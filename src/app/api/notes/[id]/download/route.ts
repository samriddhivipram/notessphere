export const dynamic = 'force-dynamic';
// src/app/api/notes/[id]/download/route.ts
// POST /api/notes/:id/download — Generate presigned URL, increment count

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, ApiError } from '@/lib/auth';
import { ok, handleError, writeAuditLog } from '@/lib/api';
import { getPresignedDownloadUrl } from '@/lib/storage';

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);

    const note = await prisma.note.findUnique({
      where: { id: params.id },
      select: { id: true, fileKey: true, fileName: true, isPublic: true, uploaderId: true },
    });

    if (!note) throw new ApiError('Note not found', 404);

    const isOwner = note.uploaderId === payload.sub;
    const canAccess = note.isPublic || isOwner || ['TEACHER', 'ADMIN'].includes(payload.role);
    if (!canAccess) throw new ApiError('You do not have access to download this note', 403);

    // Generate secure presigned URL (15 min TTL)
    const downloadUrl = await getPresignedDownloadUrl(note.fileKey, 60 * 15);

    // Increment download count (non-blocking)
    prisma.note
      .update({ where: { id: params.id }, data: { downloadCount: { increment: 1 } } })
      .catch(console.error);

    await writeAuditLog('NOTE_DOWNLOADED', payload.sub, 'note', params.id, {
      fileName: note.fileName,
    });

    return ok({
      downloadUrl,
      fileName: note.fileName,
      expiresIn: 900, // seconds
    });
  } catch (err) {
    return handleError(err);
  }
}
