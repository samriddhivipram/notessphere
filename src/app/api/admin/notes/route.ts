export const dynamic = 'force-dynamic';
// src/app/api/admin/notes/route.ts
// GET    /api/admin/notes        — All notes with full metadata (TC_NSP_053)
// DELETE /api/admin/notes/:id   — Remove note with documented reason (TC_NSP_054)

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, noContent, handleError, parsePagination, writeAuditLog } from '@/lib/api';
import { deleteFile } from '@/lib/storage';
import { sendContentRemovedEmail } from '@/lib/email';

export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN'); // TC_NSP_053

    const sp = req.nextUrl.searchParams;
    const { page, pageSize, skip } = parsePagination(sp);
    const status = sp.get('status') ?? undefined;
    const q      = sp.get('q') ?? undefined;

    const where: any = {
      AND: [
        status ? { status } : {},
        q ? { OR: [
          { title: { contains: q } },
          { description: { contains: q } },
        ]} : {},
      ],
    };

    const [notes, total] = await Promise.all([
      prisma.note.findMany({
        where,
        include: {
          subject:  { select: { id: true, name: true, color: true } },
          uploader: { select: { id: true, name: true, email: true, role: true } },
          reviewer: { select: { id: true, name: true } },
          _count:   { select: { ratings: true, comments: true, bookmarks: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.note.count({ where }),
    ]);

    return ok({ data: notes, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
  } catch (err) {
    return handleError(err);
  }
}
