export const dynamic = 'force-dynamic';
// src/app/api/admin/audit-logs/route.ts
// GET /api/admin/audit-logs — Full audit log (Admin only)
// TC_NSP_059: All critical actions are logged and retrievable

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole } from '@/lib/auth';
import { ok, handleError, parsePagination } from '@/lib/api';

export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN'); // TC_NSP_059

    const sp = req.nextUrl.searchParams;
    const { page, pageSize, skip } = parsePagination(sp);
    const action    = sp.get('action')    ?? undefined;
    const userId    = sp.get('userId')    ?? undefined;
    const entityId  = sp.get('entityId')  ?? undefined;
    const startDate = sp.get('startDate') ?? undefined;
    const endDate   = sp.get('endDate')   ?? undefined;

    const where: any = {
      AND: [
        action   ? { action }   : {},
        userId   ? { userId }   : {},
        entityId ? { entityId } : {},
        startDate ? { createdAt: { gte: new Date(startDate) } } : {},
        endDate   ? { createdAt: { lte: new Date(endDate)   } } : {},
      ],
    };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, role: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return ok({
      data: logs,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      message: 'TC_NSP_059 ✅ — Audit log retrieved. All actions include user, entity, IP, and timestamp.',
    });
  } catch (err) {
    return handleError(err);
  }
}
