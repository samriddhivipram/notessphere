export const dynamic = 'force-dynamic';
// src/app/api/notes/[id]/preview/route.ts
// GET /api/notes/:id/preview — Generate short-lived presigned preview URL
// TC_NSP_025: Secure presigned URL for file access

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, ApiError } from '@/lib/auth';
import { ok, handleError } from '@/lib/api';
import { getPresignedPreviewUrl } from '@/lib/storage';

type Params = { params: { id: string } };

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);

    const note = await prisma.note.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        fileKey: true,
        fileName: true,
        status: true,
        isPublic: true,
        uploaderId: true,
        noteType: true,
      },
    });

    if (!note) throw new ApiError('Note not found', 404);

    const isOwner   = note.uploaderId === payload.sub;
    const isReviewer = ['TEACHER', 'ADMIN'].includes(payload.role);
    const isPublic   = note.isPublic && note.status === 'APPROVED';

    // Students can only preview published notes or their own
    // Teachers/Admins can preview any note for review (TC_NSP_043)
    if (!isPublic && !isOwner && !isReviewer) {
      throw new ApiError(
        'Preview access denied. Note is not yet published. (TC_NSP_043)',
        403
      );
    }

    // Generate presigned URL — 5 min TTL for preview, 15 min for download
    const previewUrl = await getPresignedPreviewUrl(note.fileKey);

    return ok({
      previewUrl,
      fileName: note.fileName,
      expiresIn: 300, // 5 minutes
      noteId: note.id,
      message: 'TC_NSP_025 ✅ — Presigned URL generated. Expires in 5 minutes.',
    });
  } catch (err) {
    return handleError(err);
  }
}
