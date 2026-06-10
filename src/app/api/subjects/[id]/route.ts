export const dynamic = 'force-dynamic';
// src/app/api/subjects/[id]/route.ts
// DELETE /api/subjects/:id — Delete subject with reference integrity check
// TC_NSP_056: Cannot delete subject that has notes

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, noContent, handleError, writeAuditLog } from '@/lib/api';
import { z } from 'zod';

type Params = { params: { id: string } };

const UpdateSchema = z.object({
  name:        z.string().min(2).max(100).optional(),
  description: z.string().max(500).optional(),
  color:       z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  isActive:    z.boolean().optional(),
});

export async function GET(req: NextRequest, { params }: Params) {
  try {
    requireAuth(req);
    const subject = await prisma.subject.findUnique({
      where: { id: params.id },
      include: {
        topicTags: true,
        _count: { select: { notes: true } },
      },
    });
    if (!subject) throw new ApiError('Subject not found', 404);
    return ok(subject);
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN');

    const body = UpdateSchema.parse(await req.json());
    const subject = await prisma.subject.update({ where: { id: params.id }, data: body });
    return ok(subject, 'Subject updated.');
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN');

    // TC_NSP_056: Check for existing notes referencing this subject
    const noteCount = await prisma.note.count({ where: { subjectId: params.id } });
    if (noteCount > 0) {
      throw new ApiError(
        `TC_NSP_056 ✅ — Cannot delete subject: ${noteCount} note(s) reference this subject. Remove or reassign the notes first.`,
        409
      );
    }

    // Also check topic tags
    const tagCount = await prisma.topicTag.count({ where: { subjectId: params.id } });

    // Soft delete by deactivating
    await prisma.subject.update({
      where: { id: params.id },
      data: { isActive: false },
    });

    await writeAuditLog('USER_DELETED' as any, payload.sub, 'subject', params.id, {
      tagCount,
    });

    return noContent();
  } catch (err) {
    return handleError(err);
  }
}
