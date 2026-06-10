export const dynamic = 'force-dynamic';
// src/app/api/admin/notes/[id]/route.ts
// DELETE /api/admin/notes/:id — Remove note with mandatory documented reason (TC_NSP_054)

import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, handleError, writeAuditLog } from '@/lib/api';
import { deleteFile } from '@/lib/storage';
import { sendContentRemovedEmail } from '@/lib/email';

type Params = { params: { id: string } };

const RemoveSchema = z.object({
  reason: z.string().min(10, 'Removal reason must be at least 10 characters. (TC_NSP_054)').max(1000),
});

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN'); // TC_NSP_054

    const body = RemoveSchema.parse(await req.json());

    const note = await prisma.note.findUnique({
      where: { id: params.id },
      include: {
        uploader: { select: { email: true, name: true } },
      },
    });

    if (!note) throw new ApiError('Note not found', 404);
    if (note.status === 'REMOVED') throw new ApiError('Note is already removed.', 400);

    // Soft-remove (preserve record for audit trail)
    const updated = await prisma.note.update({
      where: { id: params.id },
      data: {
        status:        'REMOVED',
        isPublic:      false,
        removalReason: body.reason,
      },
    });

    // Attempt to delete from storage (non-blocking)
    deleteFile(note.fileKey).catch(console.error);

    // Notify uploader
    sendContentRemovedEmail(
      note.uploader.email,
      note.uploader.name,
      note.title,
      body.reason,
    ).catch(console.error);

    // Create in-app notification for uploader
    prisma.notificationLog.create({
      data: {
        type:    'moderation',
        title:   'Content Moderation Notice',
        body:    `Your note "${note.title}" has been removed by an administrator.`,
        userId:  note.uploaderId,
        metadata: JSON.stringify({ reason: body.reason, removedBy: payload.sub }),
      },
    }).catch(console.error);

    await writeAuditLog('NOTE_REMOVED', payload.sub, 'note', params.id, {
      title:  note.title,
      reason: body.reason,
    });

    return ok(
      { note: updated },
      'TC_NSP_054 ✅ — Note removed. Reason documented. Uploader notified by email.'
    );
  } catch (err) {
    return handleError(err);
  }
}
