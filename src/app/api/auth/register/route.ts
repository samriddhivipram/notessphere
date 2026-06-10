export const dynamic = 'force-dynamic';
// src/app/api/auth/register/route.ts
import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { signToken, hashPassword, ApiError } from '@/lib/auth';
import { created, handleError, writeAuditLog } from '@/lib/api';
import { sendWelcomeEmail } from '@/lib/email';

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
  name: z.string().min(2).max(100),
  role: z.enum(['STUDENT', 'TEACHER']).default('STUDENT'),
  institution: z.string().max(200).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, name, role, institution } = RegisterSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ApiError('An account with this email already exists.', 409);

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role,
        institution,
        notifPreferences: { create: {} },
      },
    });

    const token = await signToken({
      sub: user.id,
      email: user.email,
      role: user.role as any,
      name: user.name,
    });

    // Async — don't await to avoid blocking response
    sendWelcomeEmail(user.email, user.name, role).catch(console.error);

    await writeAuditLog('USER_CREATED', user.id, 'user', user.id, { role });

    const response = created({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        institution: user.institution,
        avatarUrl: user.avatarUrl,
        emailVerified: user.emailVerified,
        isSuspended: false,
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
