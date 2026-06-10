// src/lib/prisma.ts
// Prisma client singleton.
// Requires: DATABASE_URL env var and `npm run db:generate` before running.

import { PrismaClient } from '@prisma/client';

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

// Avoid instantiating during Next.js build phase
export const prisma: PrismaClient =
  global.__prisma ?? (process.env.NEXT_PHASE === 'phase-production-build'
    ? ({} as PrismaClient)  // stub during build
    : createPrismaClient());

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}

export default prisma;
