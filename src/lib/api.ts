// src/lib/api.ts
// Shared API utilities: response builders, rate limiter, error handler

import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { AuthError, ApiError } from './auth';

// ─── Shared note select (used across GET routes) ───────────────────────────
export const NOTE_SELECT = {
  id: true,
  title: true,
  description: true,
  status: true,
  noteType: true,
  fileName: true,
  fileMimeType: true,
  fileSizeBytes: true,
  pageCount: true,
  downloadCount: true,
  viewCount: true,
  isPublic: true,
  shareToken: true,
  publishedAt: true,
  createdAt: true,
  subject: { select: { id: true, name: true, slug: true, color: true } },
  uploader: { select: { id: true, name: true, role: true, avatarUrl: true, institution: true } },
  tags: {
    select: {
      topicTag: { select: { id: true, name: true, slug: true, subjectId: true } },
    },
  },
  _count: { select: { ratings: true, comments: true, bookmarks: true } },
};

// ─────────────────────────────────────────────
// RESPONSE BUILDERS
// ─────────────────────────────────────────────

export function ok<T>(data: T, message?: string, status = 200): NextResponse {
  return NextResponse.json({ success: true, data, message }, { status });
}

export function created<T>(data: T, message?: string): NextResponse {
  return ok(data, message, 201);
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function error(message: string, status = 400): NextResponse {
  return NextResponse.json({ success: false, error: message }, { status });
}

// ─────────────────────────────────────────────
// CENTRALISED ERROR HANDLER
// ─────────────────────────────────────────────

export function handleError(err: unknown): NextResponse {
  console.error('[API Error]', err);

  if (err instanceof AuthError) {
    return error(err.message, err.statusCode);
  }
  if (err instanceof ApiError) {
    return error(err.message, err.statusCode);
  }
  if (err instanceof Error) {
    return error(err.message, 500);
  }
  return error('An unexpected error occurred', 500);
}

// ─────────────────────────────────────────────
// PAGINATION HELPER
// ─────────────────────────────────────────────

export function parsePagination(searchParams: URLSearchParams): {
  page: number;
  pageSize: number;
  skip: number;
} {
  const page = Math.max(1, Number(searchParams.get('page') ?? 1));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get('pageSize') ?? 12)));
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
}

// ─────────────────────────────────────────────
// AUDIT LOG HELPER
// ─────────────────────────────────────────────

import prisma from './prisma';


export async function writeAuditLog(
  action: string,
  userId?: string,
  entityType?: string,
  entityId?: string,
  metadata?: Record<string, unknown>,
  ipAddress?: string,
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        action: action as any,
        userId,
        entityType,
        entityId,
        metadata: metadata ? JSON.stringify(metadata) : undefined,
        ipAddress,
      },
    });
  } catch (e) {
    // Non-blocking — audit failures should never break the main flow
    console.error('[AuditLog]', e);
  }
}

// ─────────────────────────────────────────────
// RATE LIMITER (in-memory, swap for Redis in prod)
// ─────────────────────────────────────────────

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  maxRequests = 60,
  windowMs = 60_000,
): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) return false;
  entry.count++;
  return true;
}

export function rateLimitedError(): NextResponse {
  return NextResponse.json(
    { success: false, error: 'Too many requests. Please slow down.' },
    { status: 429 },
  );
}
