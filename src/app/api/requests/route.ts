export const dynamic = 'force-dynamic';
// src/app/api/requests/route.ts
// GET  /api/requests  — List note requests
// POST /api/requests  — Create note request (TC_NSP_037)

import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAuth, ApiError } from '@/lib/auth';
import { ok, created, handleError, parsePagination, writeAuditLog } from '@/lib/api';

const CreateRequestSchema = z.object({
  title:       z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().max(1000).optional(),
  subjectId:   z.string().optional(),
});

// ─────────────────────────────────────────────
// GET /api/requests
// ─────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    const sp = req.nextUrl.searchParams;
    const { page, pageSize, skip } = parsePagination(sp);
    const status = sp.get('status') ?? undefined;

    const where: any = status ? { status } : {};

    const [requests, total] = await Promise.all([
      prisma.noteRequest.findMany({
        where,
        include: {
          requestedBy: { select: { id: true, name: true, role: true, institution: true } },
          fulfilledBy: { select: { id: true, name: true } },
        },
        orderBy: { voteCount: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.noteRequest.count({ where }),
    ]);

    return ok({
      data: requests,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (err) {
    return handleError(err);
  }
}

// ─────────────────────────────────────────────
// POST /api/requests — TC_NSP_037
// ─────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const payload = requireAuth(req);

    const body = CreateRequestSchema.parse(await req.json());

    // Verify subject if provided
    if (body.subjectId) {
      const subject = await prisma.subject.findUnique({ where: { id: body.subjectId } });
      if (!subject) throw new ApiError('Invalid subject ID', 400);
    }

    const request = await prisma.noteRequest.create({
      data: {
        title:       body.title,
        description: body.description,
        subjectId:   body.subjectId,
        requestedById: payload.sub,
        voteCount:   1, // auto-upvote by creator
      },
      include: {
        requestedBy: { select: { id: true, name: true, role: true } },
      },
    });

    await writeAuditLog('REQUEST_CREATED', payload.sub, 'request', request.id, {
      title: request.title,
    });

    return created(request, 'TC_NSP_037 ✅ — Note request submitted. Others can now vote for it.');
  } catch (err) {
    return handleError(err);
  }
}
