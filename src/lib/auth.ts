// src/lib/auth.ts
import { SignJWT, jwtVerify, type JWTPayload as JosePayload } from 'jose';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import type { Role } from '@/types';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'dev-secret-change-in-production-min32chars'
);
const JWT_EXPIRES = '24h';

export interface AppJWTPayload extends JosePayload {
  sub: string;
  email: string;
  role: Role;
  name: string;
}

export async function signToken(payload: Omit<AppJWTPayload, 'iat' | 'exp'>): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES)
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<AppJWTPayload> {
  const { payload } = await jwtVerify(token, JWT_SECRET);
  return payload as AppJWTPayload;
}

export function extractBearerToken(req: NextRequest): string | null {
  const auth = req.headers.get('authorization');
  if (auth?.startsWith('Bearer ')) return auth.slice(7);
  return req.cookies.get('nsp-token')?.value ?? null;
}

export function requireAuth(req: NextRequest): AppJWTPayload {
  // In API routes, middleware has already validated and injected headers
  const userId = req.headers.get('x-user-id');
  const email  = req.headers.get('x-user-email');
  const role   = req.headers.get('x-user-role') as Role;
  const name   = req.headers.get('x-user-name') ?? '';

  if (!userId || !role) {
    throw new AuthError('Authentication required', 401);
  }

  return { sub: userId, email: email ?? '', role, name };
}

export function requireRole(payload: AppJWTPayload, ...roles: Role[]): void {
  if (!roles.includes(payload.role)) {
    throw new AuthError(
      `Access denied. Required: [${roles.join(', ')}]. You have: ${payload.role}`,
      403
    );
  }
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export class AuthError extends Error {
  constructor(message: string, public statusCode = 401) {
    super(message);
    this.name = 'AuthError';
  }
}

export class ApiError extends Error {
  constructor(message: string, public statusCode = 400) {
    super(message);
    this.name = 'ApiError';
  }
}
