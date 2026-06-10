export const dynamic = 'force-dynamic';
// src/app/api/notifications/[id]/read/route.ts
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, ApiError } from '@/lib/auth';
import { ok, handleError } from '@/lib/api';

type Params = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);

    const notif = await prisma.notificationLog.findUnique({ where: { id: params.id } });
    if (!notif) throw new ApiError('Notification not found', 404);
    if (notif.userId !== payload.sub) throw new ApiError('Access denied', 403);

    const updated = await prisma.notificationLog.update({
      where: { id: params.id },
      data: { isRead: true },
    });

    return ok(updated);
  } catch (err) {
    return handleError(err);
  }
}
