export const dynamic = 'force-dynamic';
// src/app/api/notifications/route.ts
// GET  /api/notifications        — List notifications
// POST /api/notifications/read-all — Mark all read

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { ok, handleError } from '@/lib/api';

export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    const sp = req.nextUrl.searchParams;
    const onlyUnread = sp.get('unread') === 'true';

    const where: any = { userId: payload.sub };
    if (onlyUnread) where.isRead = false;

    const notifications = await prisma.notificationLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const unreadCount = await prisma.notificationLog.count({
      where: { userId: payload.sub, isRead: false },
    });

    return ok({ notifications, unreadCount });
  } catch (err) {
    return handleError(err);
  }
}
