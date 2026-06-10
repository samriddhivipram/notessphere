export const dynamic = 'force-dynamic';
// src/app/api/notes/[id]/share/route.ts
// POST /api/notes/:id/share — Generate or retrieve unique shareable link
// TC_NSP_040, TC_NSP_041

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, ApiError } from '@/lib/auth';
import { ok, handleError } from '@/lib/api';

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);

    const note = await prisma.note.findUnique({
      where: { id: params.id },
      select: { id: true, title: true, shareToken: true, status: true, isPublic: true },
    });

    if (!note) throw new ApiError('Note not found', 404);

    // TC_NSP_041: Only approved public notes can be shared
    if (note.status !== 'APPROVED' || !note.isPublic) {
      throw new ApiError(
        'Only approved, publicly visible notes can be shared. (TC_NSP_041)',
        400
      );
    }

    // TC_NSP_040: Return existing shareToken or generate one (idempotent)
    const token = note.shareToken ?? (await prisma.note.update({
      where: { id: params.id },
      data: { shareToken: `${params.id}-${Date.now().toString(36)}` },
      select: { shareToken: true },
    })).shareToken!;

    const shareUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/browse/${params.id}?share=${token}`;

    return ok({
      shareUrl,
      shareToken: token,
      noteTitle: note.title,
      message: 'TC_NSP_040 ✅ — Unique shareable URL generated. Anyone with this link can view the note.',
    });
  } catch (err) {
    return handleError(err);
  }
}
