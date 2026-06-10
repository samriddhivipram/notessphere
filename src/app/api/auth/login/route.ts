export const dynamic = 'force-dynamic';
// src/app/api/auth/login/route.ts
import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { signToken, verifyPassword, hashPassword, ApiError } from '@/lib/auth';
import { ok, handleError, writeAuditLog, checkRateLimit, rateLimitedError } from '@/lib/api';
import { sendWelcomeEmail } from '@/lib/email';

const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const ACCOUNT_LOCK_THRESHOLD = 5;
const ACCOUNT_LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') ?? 'unknown';

    // Rate limit: 10 login attempts per minute per IP
    if (!checkRateLimit(`login:${ip}`, 10, 60_000)) {
      return rateLimitedError();
    }

    const body = await req.json();
    const { email, password } = LoginSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { email } });

    // Don't reveal whether user exists
    if (!user) {
      return handleError(new ApiError('Invalid email or password', 401));
    }

    // Account lock check
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await writeAuditLog('LOGIN_LOCKED', user.id, 'user', user.id, { ip });
      throw new ApiError(
        `Account temporarily locked. Try again after ${user.lockedUntil.toLocaleTimeString()}.`,
        403,
      );
    }

    if (user.isSuspended) {
      throw new ApiError('Your account has been suspended. Contact support.', 403);
    }

    const passwordOk = await verifyPassword(password, user.passwordHash);

    if (!passwordOk) {
      const newCount = user.failedLoginCount + 1;
      const shouldLock = newCount >= ACCOUNT_LOCK_THRESHOLD;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginCount: newCount,
          lockedUntil: shouldLock
            ? new Date(Date.now() + ACCOUNT_LOCK_DURATION_MS)
            : null,
        },
      });

      await writeAuditLog('LOGIN_FAILED', user.id, 'user', user.id, { ip, attempt: newCount });

      if (shouldLock) {
        throw new ApiError(
          'Too many failed attempts. Account locked for 15 minutes.',
          403,
        );
      }

      throw new ApiError('Invalid email or password', 401);
    }

    // Successful login — reset failed count
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 0, lockedUntil: null },
    });

    const token = await signToken({
      sub: user.id,
      email: user.email,
      role: user.role as any,
      name: user.name,
    });

    await writeAuditLog('LOGIN_SUCCESS', user.id, 'user', user.id, { ip });

    const response = ok({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        institution: user.institution,
        avatarUrl: user.avatarUrl,
        emailVerified: user.emailVerified,
        isSuspended: user.isSuspended,
      },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });
    response.cookies.set('nsp-token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 24 * 60 * 60,
    });
    return response;
  } catch (err) {
    return handleError(err);
  }
}
