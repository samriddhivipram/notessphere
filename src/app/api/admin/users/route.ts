export const dynamic = 'force-dynamic';
// src/app/api/admin/users/route.ts
import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, handleError, parsePagination, writeAuditLog } from '@/lib/api';

export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN');

    const sp = req.nextUrl.searchParams;
    const { page, pageSize, skip } = parsePagination(sp);
    const q = sp.get('q') ?? '';
    const role = sp.get('role') ?? undefined;
    const status = sp.get('status') ?? undefined;

    const where: any = {
      AND: [
        { isActive: true },
        q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] } : {},
        role ? { role } : {},
        status === 'suspended' ? { isSuspended: true } : status === 'active' ? { isSuspended: false } : {},
      ],
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true, email: true, name: true, role: true, institution: true,
          isActive: true, isSuspended: true, suspensionReason: true,
          emailVerified: true, createdAt: true,
          _count: { select: { uploadedNotes: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.user.count({ where }),
    ]);

    return ok({
      data: users.map((u) => ({ ...u, uploadCount: u._count.uploadedNotes })),
      total, page, pageSize, totalPages: Math.ceil(total / pageSize),
    });
  } catch (err) {
    return handleError(err);
  }
}
