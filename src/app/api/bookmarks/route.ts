export const dynamic = 'force-dynamic';
// src/app/api/bookmarks/route.ts
import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { ok, created, handleError, writeAuditLog, NOTE_SELECT } from '@/lib/api';

export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: payload.sub },
      include: {
        note: {
          select: NOTE_SELECT,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const noteIds = bookmarks.map((b) => b.note.id);
    const ratingAggs = await prisma.rating.groupBy({
      by: ['noteId'],
      where: { noteId: { in: noteIds } },
      _avg: { stars: true },
    });
    const ratingMap = Object.fromEntries(
      ratingAggs.map((r) => [r.noteId, r._avg.stars ?? 0]),
    );

    const enriched = bookmarks.map((b) => {
      const n = b.note;
      return {
        ...b,
        note: {
          ...n,
          tags: n.tags.map((t) => t.topicTag),
          averageRating: Math.round((ratingMap[n.id] ?? 0) * 10) / 10,
          ratingCount: n._count.ratings,
          commentCount: n._count.comments,
          isBookmarked: true,
        },
      };
    });

    return ok(enriched);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    const { noteId } = z.object({ noteId: z.string() }).parse(await req.json());

    const bookmark = await prisma.bookmark.upsert({
      where: { noteId_userId: { noteId, userId: payload.sub } },
      update: {},
      create: { noteId, userId: payload.sub },
    });

    await writeAuditLog('NOTE_BOOKMARKED', payload.sub, 'note', noteId);
    return created(bookmark, 'Bookmarked successfully.');
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    const noteId = req.nextUrl.searchParams.get('noteId');
    if (!noteId) return handleError(new Error('noteId is required'));

    await prisma.bookmark.deleteMany({
      where: { noteId, userId: payload.sub },
    });
    return ok(null, 'Bookmark removed.');
  } catch (err) {
    return handleError(err);
  }
}
