export const dynamic = 'force-dynamic';
// src/app/api/notes/route.ts
// GET  /api/notes  — Browse/search notes
// POST /api/notes  — Upload a new note

import { NextRequest } from 'next/server';
import { z } from 'zod';
import type { NoteStatus, NoteType } from '@/types';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, created, handleError, parsePagination, writeAuditLog, NOTE_SELECT } from '@/lib/api';
import {
  uploadFile,
  validateMimeType,
  validateExtension,
  validateFileSize,
} from '@/lib/storage';
import { sendSubmissionConfirmationEmail } from '@/lib/email';


// ─────────────────────────────────────────────
// ─────────────────────────────────────────────
// GET /api/notes
// ─────────────────────────────────────────────

export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    const sp = req.nextUrl.searchParams;
    const { page, pageSize, skip } = parsePagination(sp);

    const q = sp.get('q') ?? '';
    const subjectId = sp.get('subjectId') ?? undefined;
    const status = sp.get('status') as string | null;
    const uploaderId = sp.get('uploaderId') ?? undefined;
    const sortBy = sp.get('sortBy') ?? 'publishedAt';

    // Visibility rules
    const isAdmin = payload.role === 'ADMIN';
    const isTeacher = payload.role === 'TEACHER';

    const whereClause: any = {
      AND: [
        // Role-based visibility
        isAdmin
          ? {}
          : isTeacher
          ? { OR: [{ isPublic: true }, { uploaderId: payload.sub }] }
          : { OR: [{ isPublic: true, status: 'APPROVED' }, { uploaderId: payload.sub }] },
        // Search
        q
          ? {
              OR: [
                { title: { contains: q } },
                { description: { contains: q } },
              ],
            }
          : {},
        subjectId ? { subjectId } : {},
        uploaderId ? { uploaderId } : {},
        status && isAdmin ? { status } : {},
      ],
    };

    const orderBy: any =
      sortBy === 'downloads'
        ? { downloadCount: 'desc' }
        : sortBy === 'rating'
        ? { ratings: { _count: 'desc' } }
        : { publishedAt: 'desc' };

    const [notes, total] = await Promise.all([
      prisma.note.findMany({
        where: whereClause,
        select: NOTE_SELECT,
        orderBy,
        skip,
        take: pageSize,
      }),
      prisma.note.count({ where: whereClause }),
    ]);

    // Attach average ratings and bookmark status
    const noteIds = notes.map((n) => n.id);
    const [ratingAggs, userBookmarks] = await Promise.all([
      prisma.rating.groupBy({
        by: ['noteId'],
        where: { noteId: { in: noteIds } },
        _avg: { stars: true },
      }),
      prisma.bookmark.findMany({
        where: { userId: payload.sub, noteId: { in: noteIds } },
        select: { noteId: true },
      }),
    ]);

    const ratingMap = Object.fromEntries(
      ratingAggs.map((r) => [r.noteId, r._avg.stars ?? 0]),
    );
    const bookmarkedSet = new Set(userBookmarks.map((b) => b.noteId));

    const enriched = notes.map((n) => ({
      ...n,
      tags: n.tags.map((t) => t.topicTag),
      averageRating: Math.round((ratingMap[n.id] ?? 0) * 10) / 10,
      ratingCount: n._count.ratings,
      commentCount: n._count.comments,
      isBookmarked: bookmarkedSet.has(n.id),
    }));

    return ok({ data: enriched, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
  } catch (err) {
    return handleError(err);
  }
}

// ─────────────────────────────────────────────
// POST /api/notes — Upload note
// ─────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    // Only students and teachers can upload
    requireRole(payload, 'STUDENT', 'TEACHER');

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const subjectId = formData.get('subjectId') as string;
    const tagIds = (formData.get('tagIds') as string | null)?.split(',').filter(Boolean) ?? [];

    // Validate required fields
    if (!file || !title || !description || !subjectId) {
      throw new ApiError('file, title, description and subjectId are required', 400);
    }

    // Server-side file validation (OWASP)
    if (!validateMimeType(file.type)) {
      throw new ApiError(`File type '${file.type}' is not allowed. Use PDF, DOCX, PPTX, PNG, or JPG.`, 400);
    }
    if (!validateExtension(file.name)) {
      throw new ApiError('File extension does not match allowed types.', 400);
    }
    if (!validateFileSize(file.size)) {
      throw new ApiError('File size exceeds the 50 MB limit.', 400);
    }

    // Verify subject exists
    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) throw new ApiError('Invalid subject ID', 400);

    // Upload to cloud storage
    const buffer = Buffer.from(await file.arrayBuffer());
    const { key, url } = await uploadFile(buffer, file.type as any, file.name);

    // Teacher uploads are immediately published; student uploads go to review
    const isTeacher = payload.role === 'TEACHER';
    const status: NoteStatus = isTeacher ? 'APPROVED' : 'PENDING_REVIEW';
    const noteType: NoteType = isTeacher ? 'TEACHER_LECTURE' : 'STUDENT_UPLOAD';

    const note = await prisma.note.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        status,
        noteType,
        fileUrl: url,
        fileKey: key,
        fileName: file.name,
        fileMimeType: file.type,
        fileSizeBytes: file.size,
        isPublic: isTeacher,
        publishedAt: isTeacher ? new Date() : null,
        subjectId,
        uploaderId: payload.sub,
        tags:
          tagIds.length > 0
            ? { create: tagIds.map((id) => ({ topicTagId: id })) }
            : undefined,
      },
    });

    // Async notifications
    if (isTeacher) {
      // Teacher: nothing to review
    } else {
      sendSubmissionConfirmationEmail(
        payload.email,
        payload.name,
        note.title,
      ).catch(console.error);
    }

    await writeAuditLog('NOTE_UPLOADED', payload.sub, 'note', note.id, {
      title: note.title,
      status,
    });

    return created({ note }, `Note ${isTeacher ? 'published' : 'submitted for review'} successfully.`);
  } catch (err) {
    return handleError(err);
  }
}
