export const dynamic = 'force-dynamic';
// src/app/api/review/[id]/approve/route.ts
// POST /api/review/:id/approve

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, handleError, writeAuditLog } from '@/lib/api';
import { sendApprovalEmail } from '@/lib/email';

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'TEACHER', 'ADMIN');

    const note = await prisma.note.findUnique({
      where: { id: params.id },
      include: { uploader: { select: { email: true, name: true } } },
    });

    if (!note) throw new ApiError('Note not found', 404);
    if (note.status !== 'PENDING_REVIEW') {
      throw new ApiError(`Note is already in '${note.status}' status`, 400);
    }

    const updated = await prisma.note.update({
      where: { id: params.id },
      data: {
        status: 'APPROVED',
        isPublic: true,
        publishedAt: new Date(),
        reviewerId: payload.sub,
        reviewedAt: new Date(),
      },
    });

    // Async email notification to student
    sendApprovalEmail(
      note.uploader.email,
      note.uploader.name,
      note.title,
      note.id,
    ).catch(console.error);

    // Async in-app notification
    prisma.notificationLog.create({
      data: {
        type: 'approval',
        title: 'Your note was approved!',
        body: `"${note.title}" has been approved and is now publicly accessible.`,
        userId: note.uploaderId,
        metadata: JSON.stringify({ noteId: note.id }),
      },
    }).catch(console.error);

    await writeAuditLog('NOTE_APPROVED', payload.sub, 'note', params.id, {
      title: note.title,
    });

    return ok({ note: updated }, 'Note approved and published successfully.');
  } catch (err) {
    return handleError(err);
  }
}
