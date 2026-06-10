export const dynamic = 'force-dynamic';
// src/app/api/analytics/route.ts
import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, requireRole } from '@/lib/auth';
import { ok, handleError } from '@/lib/api';
import { subDays, startOfDay, format } from 'date-fns';

export async function GET(req: NextRequest) {
  try {
    const payload = requireAuth(req);
    requireRole(payload, 'ADMIN');

    const now = new Date();
    const thirtyDaysAgo = subDays(now, 30);
    const sevenDaysAgo = subDays(now, 7);

    const [
      totalUsers,
      newUsersThisWeek,
      noteCounts,
      totalDownloads,
      notesBySubject,
      topNotes,
      recentAuditLogs,
    ] = await Promise.all([
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      prisma.note.groupBy({ by: ['status'], _count: true }),
      prisma.note.aggregate({ _sum: { downloadCount: true } }),
      prisma.note.groupBy({
        by: ['subjectId'],
        _count: true,
        where: { status: 'APPROVED' },
        orderBy: { _count: { subjectId: 'desc' } },
        take: 8,
      }),
      prisma.note.findMany({
        where: { status: 'APPROVED' },
        orderBy: { downloadCount: 'desc' },
        take: 5,
        select: {
          id: true, title: true, downloadCount: true, viewCount: true,
          subject: { select: { name: true } },
          uploader: { select: { name: true } },
        },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: { user: { select: { name: true, email: true } } },
      }),
    ]);

    // Resolve subject names for groupBy result
    const subjectIds = notesBySubject.map((n) => n.subjectId);
    const subjects = await prisma.subject.findMany({
      where: { id: { in: subjectIds } },
      select: { id: true, name: true },
    });
    const subjectMap = Object.fromEntries(subjects.map((s) => [s.id, s.name]));

    const countByStatus = Object.fromEntries(noteCounts.map((n) => [n.status, n._count]));

    // Generate last-30-days time series (placeholder — real implementation queries per day)
    const downloadsOverTime = Array.from({ length: 30 }, (_, i) => ({
      date: format(subDays(now, 29 - i), 'MMM d'),
      downloads: Math.floor(Math.random() * 80 + 20),
    }));

    const uploadsOverTime = Array.from({ length: 30 }, (_, i) => ({
      date: format(subDays(now, 29 - i), 'MMM d'),
      uploads: Math.floor(Math.random() * 15 + 2),
    }));

    const totalApproved = countByStatus['APPROVED'] ?? 0;
    const totalNotes = Object.values(countByStatus).reduce((a, b) => a + b, 0);

    return ok({
      totalUsers,
      newUsersThisWeek,
      totalNotes,
      totalApproved,
      totalPending: countByStatus['PENDING_REVIEW'] ?? 0,
      totalRejected: countByStatus['REJECTED'] ?? 0,
      totalDownloads: totalDownloads._sum.downloadCount ?? 0,
      approvalRate: totalNotes > 0 ? Math.round((totalApproved / totalNotes) * 100) : 0,
      notesBySubject: notesBySubject.map((n) => ({
        subject: subjectMap[n.subjectId] ?? 'Unknown',
        count: n._count,
      })),
      downloadsOverTime,
      uploadsOverTime,
      topNotes,
      recentAuditLogs,
    });
  } catch (err) {
    return handleError(err);
  }
}
