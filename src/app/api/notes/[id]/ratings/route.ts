export const dynamic = 'force-dynamic';
// src/app/api/notes/[id]/ratings/route.ts
import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, handleError, writeAuditLog } from '@/lib/api';

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'STUDENT');

    const { stars } = z.object({ stars: z.number().int().min(1).max(5) }).parse(await req.json());

    // Check note exists and is approved
    const note = await prisma.note.findUnique({
      where: { id: params.id },
      select: { id: true, status: true, uploaderId: true },
    });
    if (!note) throw new ApiError('Note not found', 404);
    if (note.status !== 'APPROVED') throw new ApiError('Can only rate approved notes', 400);
    if (note.uploaderId === payload.sub) throw new ApiError('Cannot rate your own note', 400);

    const rating = await prisma.rating.upsert({
      where: { noteId_userId: { noteId: params.id, userId: payload.sub } },
      update: { stars },
      create: { stars, noteId: params.id, userId: payload.sub },
    });

    // Get updated average
    const agg = await prisma.rating.aggregate({
      where: { noteId: params.id },
      _avg: { stars: true },
      _count: true,
    });

    await writeAuditLog('NOTE_RATED', payload.sub, 'note', params.id, { stars });

    return ok({
      rating,
      averageRating: Math.round((agg._avg.stars ?? 0) * 10) / 10,
      ratingCount: agg._count,
    });
  } catch (err) {
    return handleError(err);
  }
}
