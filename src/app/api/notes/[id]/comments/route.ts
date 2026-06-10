export const dynamic = 'force-dynamic';
// src/app/api/notes/[id]/comments/route.ts
import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAuth, ApiError } from '@/lib/auth';
import { ok, created, handleError, writeAuditLog } from '@/lib/api';

type Params = { params: { id: string } };

export async function GET(req: NextRequest, { params }: Params) {
  try {
    requireAuth(req);
    const comments = await prisma.comment.findMany({
      where: { noteId: params.id, parentId: null },
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, name: true, role: true, avatarUrl: true } },
        replies: {
          include: {
            author: { select: { id: true, name: true, role: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    return ok(comments);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    const { text, parentId } = z.object({
      text: z.string().min(1).max(2000),
      parentId: z.string().optional(),
    }).parse(await req.json());

    const note = await prisma.note.findUnique({
      where: { id: params.id },
      select: { id: true, status: true, isPublic: true },
    });
    if (!note) throw new ApiError('Note not found', 404);
    if (!note.isPublic && payload.role === 'STUDENT') {
      throw new ApiError('Cannot comment on a note that is not yet published', 400);
    }

    const comment = await prisma.comment.create({
      data: {
        text,
        isTeacher: payload.role === 'TEACHER',
        noteId: params.id,
        authorId: payload.sub,
        parentId: parentId ?? null,
      },
      include: {
        author: { select: { id: true, name: true, role: true, avatarUrl: true } },
      },
    });

    await writeAuditLog('NOTE_COMMENTED', payload.sub, 'note', params.id);
    return created(comment, 'Comment posted.');
  } catch (err) {
    return handleError(err);
  }
}
