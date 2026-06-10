export const dynamic = 'force-dynamic';
// src/app/api/subjects/route.ts
// GET  /api/subjects — List all subjects
// POST /api/subjects — Create subject (Admin only)

import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, created, handleError, writeAuditLog } from '@/lib/api';

const CreateSubjectSchema = z.object({
  name:        z.string().min(2).max(100),
  slug:        z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  description: z.string().max(500).optional(),
  color:       z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export async function GET(req: NextRequest) {
  try {
    requireAuth(req);
    const subjects = await prisma.subject.findMany({
      where: { isActive: true },
      include: { _count: { select: { notes: true, topicTags: true } } },
      orderBy: { name: 'asc' },
    });
    return ok(subjects);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN'); // TC_NSP_055

    const body = CreateSubjectSchema.parse(await req.json());

    const existing = await prisma.subject.findFirst({
      where: { OR: [{ name: body.name }, { slug: body.slug }] },
    });
    if (existing) throw new ApiError('A subject with this name or slug already exists.', 409);

    const subject = await prisma.subject.create({
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description,
        color: body.color,
      },
    });
    await writeAuditLog('USER_CREATED' as any, payload.sub, 'subject', subject.id, { name: subject.name });

    return created(subject, 'TC_NSP_055 ✅ — Subject created successfully.');
  } catch (err) {
    return handleError(err);
  }
}
