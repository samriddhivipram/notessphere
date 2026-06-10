export const dynamic = 'force-dynamic';
// src/app/api/review/[id]/reject/route.ts
// POST /api/review/:id/reject — Mandatory feedback required

import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, handleError, writeAuditLog } from '@/lib/api';
import { sendRejectionEmail } from '@/lib/email';

const RejectSchema = z.object({
  feedback: z
    .string()
    .min(20, 'Rejection feedback must be at least 20 characters.')
    .max(2000),
});

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'TEACHER', 'ADMIN');

    const body = await req.json();
    const { feedback } = RejectSchema.parse(body);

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
        status: 'REJECTED',
        isPublic: false,
        rejectionReason: feedback,
        reviewerId: payload.sub,
        reviewedAt: new Date(),
      },
    });

    // Store structured teacher feedback as a special comment
    await prisma.comment.create({
      data: {
        text: feedback,
        isTeacher: true,
        noteId: params.id,
        authorId: payload.sub,
      },
    });

    // Async email notification with feedback
    sendRejectionEmail(
      note.uploader.email,
      note.uploader.name,
      note.title,
      feedback,
    ).catch(console.error);

    // In-app notification
    prisma.notificationLog.create({
      data: {
        type: 'rejection',
        title: 'Note review update',
        body: `"${note.title}" requires changes. Check the feedback from your teacher.`,
        userId: note.uploaderId,
        metadata: JSON.stringify({ noteId: note.id, feedback }),
      },
    }).catch(console.error);

    await writeAuditLog('NOTE_REJECTED', payload.sub, 'note', params.id, {
      title: note.title,
      feedback,
    });

    return ok({ note: updated }, 'Note rejected with feedback sent to student.');
  } catch (err) {
    return handleError(err);
  }
}
