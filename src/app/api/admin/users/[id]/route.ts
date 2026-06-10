export const dynamic = 'force-dynamic';
// src/app/api/admin/users/[id]/route.ts
import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole, ApiError } from '@/lib/auth';
import { ok, noContent, handleError, writeAuditLog } from '@/lib/api';

type Params = { params: { id: string } };

const UpdateSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('suspend'), reason: z.string().min(10) }),
  z.object({ action: z.literal('activate') }),
  z.object({ action: z.literal('changeRole'), role: z.enum(['STUDENT', 'TEACHER', 'ADMIN']) }),
]);

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN');

    if (params.id === payload.sub) {
      throw new ApiError('Admins cannot modify their own account status', 400);
    }

    const body = UpdateSchema.parse(await req.json());
    let updated;
    let auditAction: any;

    switch (body.action) {
      case 'suspend':
        updated = await prisma.user.update({
          where: { id: params.id },
          data: { isSuspended: true, suspensionReason: body.reason },
        });
        auditAction = 'USER_SUSPENDED';
        break;

      case 'activate':
        updated = await prisma.user.update({
          where: { id: params.id },
          data: { isSuspended: false, suspensionReason: null, failedLoginCount: 0, lockedUntil: null },
        });
        auditAction = 'USER_ROLE_CHANGED';
        break;

      case 'changeRole':
        updated = await prisma.user.update({
          where: { id: params.id },
          data: { role: body.role },
        });
        auditAction = 'USER_ROLE_CHANGED';
        break;
    }

    await writeAuditLog(auditAction, payload.sub, 'user', params.id, { action: body.action });
    return ok(updated, 'User updated successfully.');
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN');

    if (params.id === payload.sub) {
      throw new ApiError('Cannot delete your own admin account', 400);
    }

    // Soft-delete: deactivate instead of hard delete to preserve audit trail
    await prisma.user.update({
      where: { id: params.id },
      data: { isActive: false, isSuspended: true, email: `deleted_${params.id}@deleted.invalid` },
    });

    await writeAuditLog('USER_DELETED', payload.sub, 'user', params.id);
    return noContent();
  } catch (err) {
    return handleError(err);
  }
}
