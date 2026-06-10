// src/middleware.ts
// Global Next.js middleware — JWT validation + RBAC route protection
// Implements TC_NSP_001–TC_NSP_017 (auth), TC_NSP_061–TC_NSP_067 (RBAC)

import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET ?? 'fallback-dev-secret');

// ── Route permission matrix (TC_NSP_061–TC_NSP_067) ──────────────────────
const PROTECTED_ROUTES: Array<{
  pattern: RegExp;
  roles: string[];
  description: string;
}> = [
  // Admin-only
  { pattern: /^\/api\/admin\//,                         roles: ['ADMIN'],                    description: 'Admin API' },
  { pattern: /^\/api\/analytics/,                       roles: ['ADMIN'],                    description: 'Analytics API' },
  { pattern: /^\/api\/subjects\/.+\/delete/,            roles: ['ADMIN'],                    description: 'Subject deletion' },
  { pattern: /^\/admin\//,                              roles: ['ADMIN'],                    description: 'Admin pages' },
  // Teacher + Admin
  { pattern: /^\/api\/review\//,                        roles: ['TEACHER', 'ADMIN'],         description: 'Review queue API (TC_NSP_061)' },
  { pattern: /^\/review/,                               roles: ['TEACHER', 'ADMIN'],         description: 'Review queue page' },
  // Student + Teacher (uploads)
  { pattern: /^\/api\/notes$/,                          roles: ['STUDENT', 'TEACHER'],       description: 'Note upload (POST only)' },
  // Authenticated (any role)
  { pattern: /^\/api\/notes\//,                         roles: ['STUDENT', 'TEACHER', 'ADMIN'], description: 'Note detail/download' },
  { pattern: /^\/api\/bookmarks/,                       roles: ['STUDENT'],                  description: 'Bookmarks (TC_NSP_029)' },
  { pattern: /^\/api\/requests/,                        roles: ['STUDENT', 'TEACHER', 'ADMIN'], description: 'Note requests' },
  { pattern: /^\/api\/notifications/,                   roles: ['STUDENT', 'TEACHER', 'ADMIN'], description: 'Notifications' },
  { pattern: /^\/dashboard/,                            roles: ['STUDENT', 'TEACHER', 'ADMIN'], description: 'Dashboard pages' },
  { pattern: /^\/browse/,                               roles: ['STUDENT', 'TEACHER', 'ADMIN'], description: 'Browse pages' },
  { pattern: /^\/upload/,                               roles: ['STUDENT', 'TEACHER'],       description: 'Upload page' },
  { pattern: /^\/settings/,                             roles: ['STUDENT', 'TEACHER', 'ADMIN'], description: 'Settings page' },
  { pattern: /^\/notifications/,                        roles: ['STUDENT', 'TEACHER', 'ADMIN'], description: 'Notifications page' },
  { pattern: /^\/bookmarks/,                            roles: ['STUDENT'],                  description: 'Bookmarks page (student only)' },
  { pattern: /^\/requests/,                             roles: ['STUDENT', 'TEACHER', 'ADMIN'], description: 'Requests page' },
];

// Public routes — no auth needed
const PUBLIC_PATTERNS = [
  /^\/$/,
  /^\/(login|register|forgot-password)(\/|$)/,
  /^\/api\/auth\//,
  /^\/_next\//,
  /^\/favicon/,
  /^\/public\//,
  /^\/uploads\//,
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public routes immediately
  if (PUBLIC_PATTERNS.some(p => p.test(pathname))) {
    return NextResponse.next();
  }

  // Extract JWT
  const authHeader = req.headers.get('authorization');
  const cookieToken = req.cookies.get('nsp-token')?.value;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : cookieToken;

  // TC_NSP_010: Missing token → 401
  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, error: 'Authentication required. Provide a valid Bearer token. (TC_NSP_010)' },
        { status: 401 }
      );
    }
    // Redirect page requests to login
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // TC_NSP_011: Validate JWT
  let payload: { sub: string; email: string; role: string; name: string };
  try {
    const { payload: verified } = await jwtVerify(token, JWT_SECRET);
    payload = verified as typeof payload;
  } catch (err: unknown) {
    const msg = err instanceof Error && err.message.includes('expired')
      ? 'Token expired. Please log in again. (TC_NSP_012)'
      : 'Invalid token. Signature verification failed. (TC_NSP_011)';

    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ success: false, error: msg }, { status: 401 });
    }
    const resp = NextResponse.redirect(new URL('/login', req.url));
    resp.cookies.delete('nsp-token');
    return resp;
  }

  // Find matching protected route and check role
  const matchedRoute = PROTECTED_ROUTES.find(r => r.pattern.test(pathname));
  if (matchedRoute && !matchedRoute.roles.includes(payload.role)) {
    // TC_NSP_061–TC_NSP_067: Role-based access denial
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        {
          success: false,
          error: `Access denied. Role '${payload.role}' cannot access ${matchedRoute.description}. Required: [${matchedRoute.roles.join(', ')}]`,
          requiredRoles: matchedRoute.roles,
          yourRole: payload.role,
        },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  // Inject user info into request headers for downstream handlers
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-user-id',   payload.sub);
  requestHeaders.set('x-user-email', payload.email);
  requestHeaders.set('x-user-role',  payload.role);
  requestHeaders.set('x-user-name',  payload.name);

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
