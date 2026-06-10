export const dynamic = 'force-dynamic';
// src/app/api/notes/[id]/route.ts
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, noContent, handleError, writeAuditLog, NOTE_SELECT } from '@/lib/api';
import { getPresignedDownloadUrl, deleteFile } from '@/lib/storage';

type Params = { params: { id: string } };

// ─────────────────────────────────────────────
// GET /api/notes/:id — Note detail + presigned URL
// ─────────────────────────────────────────────

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    const note = await prisma.note.findUnique({
      where: { id: params.id },
      select: {
        ...NOTE_SELECT,
        fileKey: true,
        rejectionReason: true,
        removalReason: true,
        reviewedAt: true,
        reviewer: { select: { id: true, name: true, role: true, avatarUrl: true, institution: true } },
        comments: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            text: true,
            isTeacher: true,
            parentId: true,
            createdAt: true,
            updatedAt: true,
            author: { select: { id: true, name: true, role: true, avatarUrl: true } },
          },
        },
      },
    });

    if (!note) throw new ApiError('Note not found', 404);

    // Visibility guard
    const isOwner = note.uploader.id === payload.sub;
    const isAdmin = payload.role === 'ADMIN';
    const isTeacher = payload.role === 'TEACHER';

    if (!note.isPublic && !isOwner && !isAdmin && !isTeacher) {
      throw new ApiError('You do not have access to this note', 403);
    }

    // Get user's rating + bookmark status
    const [userRating, bookmark] = await Promise.all([
      prisma.rating.findUnique({
        where: { noteId_userId: { noteId: params.id, userId: payload.sub } },
        select: { stars: true },
      }),
      prisma.bookmark.findUnique({
        where: { noteId_userId: { noteId: params.id, userId: payload.sub } },
        select: { id: true },
      }),
    ]);

    // Aggregate rating
    const ratingAgg = await prisma.rating.aggregate({
      where: { noteId: params.id },
      _avg: { stars: true },
      _count: true,
    });

    // Generate presigned URL for download/preview
    let fileUrl: string | undefined;
    if (note.isPublic || isOwner || isAdmin || isTeacher) {
      fileUrl = await getPresignedDownloadUrl(note.fileKey, 60 * 10); // 10 min
    }

    // Increment view count (non-blocking)
    prisma.note
      .update({ where: { id: params.id }, data: { viewCount: { increment: 1 } } })
      .catch(console.error);

    return ok({
      ...note,
      fileUrl,
      tags: note.tags.map((t: any) => t.topicTag),
      averageRating: Math.round((ratingAgg._avg.stars ?? 0) * 10) / 10,
      ratingCount: ratingAgg._count,
      commentCount: note._count.comments,
      isBookmarked: !!bookmark,
      userRating: userRating?.stars ?? null,
    });
  } catch (err) {
    return handleError(err);
  }
}

// ─────────────────────────────────────────────
// DELETE /api/notes/:id — Admin/owner removal
// ─────────────────────────────────────────────

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    const note = await prisma.note.findUnique({
      where: { id: params.id },
      select: { id: true, fileKey: true, uploaderId: true, title: true },
    });
    if (!note) throw new ApiError('Note not found', 404);

    const isOwner = note.uploaderId === payload.sub;
    const isAdmin = payload.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      throw new ApiError('You cannot delete this note', 403);
    }

    // Delete from storage
    await deleteFile(note.fileKey);

    // Soft-remove (keep record for audit; remove public access)
    await prisma.note.update({
      where: { id: params.id },
      data: { status: 'REMOVED', isPublic: false },
    });

    await writeAuditLog('NOTE_REMOVED', payload.sub, 'note', params.id, {
      title: note.title,
      removedBy: payload.role,
    });

    return noContent();
  } catch (err) {
    return handleError(err);
  }
}
