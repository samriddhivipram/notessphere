export const dynamic = 'force-dynamic';
// src/app/api/notes/stats/route.ts
// GET /api/notes/stats — Get upload/download/bookmark stats for the current user

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { ok, handleError } from '@/lib/api';

export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    const userId = payload.sub;

    const [uploadsCount, downloadSum, bookmarksCount, avgRating] = await Promise.all([
      prisma.note.count({ where: { uploaderId: userId } }),
      prisma.note.aggregate({
        where: { uploaderId: userId },
        _sum: { downloadCount: true },
      }),
      prisma.bookmark.count({ where: { userId } }),
      prisma.rating.aggregate({
        where: { note: { uploaderId: userId } },
        _avg: { stars: true },
      }),
    ]);

    return ok({
      uploads: uploadsCount,
      downloads: downloadSum._sum.downloadCount ?? 0,
      bookmarks: bookmarksCount,
      avgRating: avgRating._avg.stars ? Math.round(avgRating._avg.stars * 10) / 10 : 0,
    });
  } catch (err) {
    return handleError(err);
  }
}
