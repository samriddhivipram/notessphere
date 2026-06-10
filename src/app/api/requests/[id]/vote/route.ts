export const dynamic = 'force-dynamic';
// src/app/api/requests/[id]/vote/route.ts
// POST /api/requests/:id/vote  — Upvote a request (TC_NSP_038)

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, ApiError } from '@/lib/auth';
import { ok, handleError } from '@/lib/api';

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);

    const request = await prisma.noteRequest.findUnique({
      where: { id: params.id },
    });

    if (!request) throw new ApiError('Request not found', 404);
    if (request.status !== 'OPEN') {
      throw new ApiError('Cannot vote on a fulfilled or closed request.', 400);
    }
    if (request.requestedById === payload.sub) {
      throw new ApiError('You cannot vote on your own request.', 400);
    }

    const updated = await prisma.noteRequest.update({
      where: { id: params.id },
      data: { voteCount: { increment: 1 } },
    });

    return ok({ voteCount: updated.voteCount, message: 'TC_NSP_038 ✅ — Vote recorded.' });
  } catch (err) {
    return handleError(err);
  }
}
