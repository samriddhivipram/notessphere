export const dynamic = 'force-dynamic';
// src/app/api/review/queue/route.ts
// GET /api/review/queue — Teacher: fetch pending notes

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole } from '@/lib/auth';
import { ok, handleError, parsePagination, NOTE_SELECT } from '@/lib/api';

export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'TEACHER', 'ADMIN');

    const sp = req.nextUrl.searchParams;
    const { page, pageSize, skip } = parsePagination(sp);

    const [notes, total] = await Promise.all([
      prisma.note.findMany({
        where: { status: 'PENDING_REVIEW', noteType: 'STUDENT_UPLOAD' },
        select: {
          ...NOTE_SELECT,
          fileKey: true,
        },
        orderBy: { createdAt: 'desc' }, // Newest first review order
        skip,
        take: pageSize,
      }),
      prisma.note.count({ where: { status: 'PENDING_REVIEW', noteType: 'STUDENT_UPLOAD' } }),
    ]);

    return ok({
      data: notes.map((n) => ({ ...n, tags: n.tags.map((t: any) => t.topicTag) })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (err) {
    return handleError(err);
  }
}
