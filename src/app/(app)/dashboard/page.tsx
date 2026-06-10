'use client';
// src/app/(app)/dashboard/page.tsx

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Upload, Download, Bookmark, Star, Users, FileText,
  CheckSquare, AlertTriangle, ArrowRight, TrendingUp,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { AppShell } from '@/components/layout/AppShell';
import { RightPanel } from '@/components/layout/RightPanel';
import { StatCard } from '@/components/dashboard/StatCard';
import { NoteCard, NoteRow } from '@/components/notes/NoteCard';
import { SkeletonGrid, SkeletonStat } from '@/components/shared/SkeletonLoader';
import { notesApi, reviewApi, adminApi } from '@/lib/apiClient';
import Link from 'next/link';

// ── Student Dashboard ─────────────────────────────────────────────────────
function StudentDashboard({ user }: { user: any }) {
  const { data: trendingRes, isLoading } = useQuery({
    queryKey: ['notes', 'trending'],
    queryFn: () => notesApi.list({ pageSize: '4', sortBy: 'downloads' }),
  });
  const trending = trendingRes?.data ?? [];

  const { data: myUploadsRes, isLoading: myUploadsLoading } = useQuery({
    queryKey: ['notes', 'my-uploads', user.id],
    queryFn: () => notesApi.list({ pageSize: '5', uploaderId: user.id }),
  });
  const myUploads = myUploadsRes?.data ?? [];

  const { data: stats } = useQuery({
    queryKey: ['user-stats', user.id],
    queryFn: () => notesApi.stats(),
  });

  return (
    <>
      {/* Greeting */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-[22px] font-bold text-primary">
          Good {getGreeting()}, {user.name.split(' ')[0]} 👋
        </h1>
        <p className="text-muted text-sm mt-0.5">You have dynamic updates and {myUploadsRes?.total ?? 0} total note uploads.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        <StatCard label="My Uploads"  value={stats?.uploads ?? 0}    icon={<Upload size={18} />}   trend="up"    trendLabel="+1 this week"  accent="mint"     index={0} />
        <StatCard label="Downloads"   value={stats?.downloads ?? 0}   icon={<Download size={18} />} trend="up"    trendLabel="+12 this week" accent="lavender" index={1} />
        <StatCard label="Bookmarked"  value={stats?.bookmarks ?? 0}   icon={<Bookmark size={18} />} trend="up"    trendLabel="+3 this month" accent="aqua"     index={2} />
        <StatCard label="Avg Rating"  value={stats?.avgRating ? String(stats.avgRating) : "0"}  icon={<Star size={18} />}     trend="up"    trendLabel="+0.2 pts"      accent="yellow"   index={3} />
      </div>

      {/* Trending Notes */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-bold text-primary">Trending Notes</h2>
        <Link href="/browse" className="text-[12px] text-mint-600 font-semibold flex items-center gap-1 hover:underline">
          Browse all <ArrowRight size={12} />
        </Link>
      </div>

      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
          {trending.map((note: any) => <NoteCard key={note.id} note={note} />)}
        </div>
      )}

      {/* My Recent Uploads */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-bold text-primary">My Recent Uploads</h2>
        <Link href="/upload" className="text-[12px] text-mint-600 font-semibold flex items-center gap-1 hover:underline">
          Upload new <ArrowRight size={12} />
        </Link>
      </div>
      <div className="card p-4">
        {myUploadsLoading ? (
          <div className="text-center py-4 text-xs text-muted">Loading uploads…</div>
        ) : myUploads.length === 0 ? (
          <div className="text-center py-6 text-xs text-muted">No uploads yet. Click &ldquo;Upload new&rdquo; above to get started!</div>
        ) : (
          myUploads.map((n: any) => (
            <NoteRow key={n.id} note={n} />
          ))
        )}
      </div>
    </>
  );
}

// ── Teacher Dashboard ─────────────────────────────────────────────────────
function TeacherDashboard({ name }: { name: string }) {
  const { data: queueRes, isLoading } = useQuery({
    queryKey: ['review', 'queue', { pageSize: '3' }],
    queryFn: () => reviewApi.queue({ pageSize: '3' }),
  });
  const queue = queueRes?.data ?? [];

  return (
    <>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-[22px] font-bold text-primary">Welcome back, {name} 👩‍🏫</h1>
        <p className="text-muted text-sm mt-0.5">{queue.length || 2} student notes awaiting your review.</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        <StatCard label="Pending Reviews"  value={queueRes?.total ?? 0}   icon={<CheckSquare size={18} />} trend="down"    trendLabel="Needs attention" accent="yellow"   index={0} />
        <StatCard label="Lectures Uploaded" value={23} icon={<Upload size={18} />}      trend="up"      trendLabel="+3 this month"  accent="mint"     index={1} />
        <StatCard label="Students Reached"  value={148} icon={<Users size={18} />}      trend="up"      trendLabel="+22 this week"  accent="lavender" index={2} />
        <StatCard label="Avg Note Rating"   value="4.8" icon={<Star size={18} />}       trend="up"      trendLabel="+0.1 pts"       accent="aqua"     index={3} />
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-bold text-primary">Review Queue</h2>
        <Link href="/review" className="text-[12px] text-mint-600 font-semibold flex items-center gap-1 hover:underline">
          Open full queue <ArrowRight size={12} />
        </Link>
      </div>

      {isLoading ? <SkeletonGrid count={2} /> : (
        <div className="space-y-3 mb-6">
          {(queue.length > 0 ? queue : MOCK_PENDING).slice(0, 2).map((note: any) => (
            <ReviewQueueCard key={note.id} note={note} />
          ))}
        </div>
      )}

      <h2 className="text-[15px] font-bold text-primary mb-3">My Lecture Notes</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {MOCK_LECTURES.map((n: any) => <NoteCard key={n.id} note={n} />)}
      </div>
    </>
  );
}

// ── Admin Dashboard ───────────────────────────────────────────────────────
function AdminDashboard() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => adminApi.analytics(),
  });

  return (
    <>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-[22px] font-bold text-primary">Admin Overview 🛡️</h1>
        <p className="text-muted text-sm mt-0.5">Platform health looks good. 1 content flag pending moderation.</p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
          {[0,1,2,3].map(i => <SkeletonStat key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
          <StatCard label="Total Users"    value={analytics?.totalUsers ?? 342}         icon={<Users size={18} />}       trend="up"   trendLabel="+18 this week" accent="mint"     index={0} />
          <StatCard label="Total Notes"    value={analytics?.totalNotes ?? 1284}        icon={<FileText size={18} />}    trend="up"   trendLabel="+47 this week" accent="lavender" index={1} />
          <StatCard label="Downloads"      value={analytics?.totalDownloads ?? 9200}    icon={<Download size={18} />}    trend="up"   trendLabel="+840 this week" accent="aqua"    index={2} />
          <StatCard label="Flagged"        value={1}                                     icon={<AlertTriangle size={18} />} trend="neutral" trendLabel="Needs review" accent="yellow" index={3} />
        </div>
      )}

      {/* Mini chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <MiniBarChart
          title="Monthly Downloads"
          data={[180, 240, 310, 280, 420, 510]}
          labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
          color="var(--mint-600)"
        />
        <div className="card">
          <h3 className="text-[13px] font-bold text-primary mb-3 flex items-center gap-2">
            <TrendingUp size={15} className="text-mint-600" />
            Notes by Subject
          </h3>
          {[['Computer Science', 38], ['Mathematics', 22], ['Data Science', 18], ['Physics', 12], ['Networks', 10]].map(([s, p]) => (
            <div key={s} className="mb-2.5">
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-secondary">{s}</span>
                <span className="text-mint-600 font-bold">{p}%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${p}%` }} /></div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick action: flagged content */}
      <div className="mb-4 p-4 rounded-2xl border border-red-200 bg-red-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center">
            <AlertTriangle size={18} className="text-red-500" />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-primary">1 note flagged for policy violation</p>
            <p className="text-[11px] text-muted">Flagged by 3 users · Uploaded by Vikram Singh</p>
          </div>
        </div>
        <Link href="/admin/moderation" className="btn-danger text-xs py-1.5 px-3">Review</Link>
      </div>

      <h2 className="text-[15px] font-bold text-primary mb-3">Recent Users</h2>
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-surface-2 border-b border-soft">
              {['User', 'Role', 'Status', 'Uploads', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-2.5 text-muted font-semibold text-[10px] uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_USERS.slice(0, 4).map(u => (
              <tr key={u.id} className="border-b border-soft last:border-0 hover:bg-surface-2 transition-colors">
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full gradient-mint flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                      {u.name.split(' ').map((w: string) => w[0]).join('')}
                    </div>
                    <div>
                      <p className="font-semibold text-primary">{u.name}</p>
                      <p className="text-[10px] text-muted">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-2.5"><span className={`role-${u.role.toLowerCase()}`}>{u.role}</span></td>
                <td className="px-4 py-2.5"><span className={u.status === 'active' ? 'badge-approved' : 'badge-rejected'}>{u.status}</span></td>
                <td className="px-4 py-2.5 text-secondary">{u.uploads}</td>
                <td className="px-4 py-2.5">
                  <div className="flex gap-1.5">
                    <button className="btn-outline py-1 px-2.5 text-[11px]">View</button>
                    <button className="py-1 px-2.5 text-[11px] rounded-lg bg-yellow-50 text-yellow-600 border border-yellow-200 font-semibold">Role</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ── Mini bar chart ─────────────────────────────────────────────────────────
function MiniBarChart({ title, data, labels, color }: { title: string; data: number[]; labels: string[]; color: string }) {
  const max = Math.max(...data);
  return (
    <div className="card">
      <h3 className="text-[13px] font-bold text-primary mb-4">{title}</h3>
      <div className="flex items-end gap-1.5 h-24">
        {data.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(v / max) * 80}px` }}
              transition={{ delay: i * 0.05, duration: 0.5 }}
              className="w-full rounded-t-sm"
              style={{ background: color, opacity: 0.7 + (i / data.length) * 0.3 }}
              title={v.toString()}
            />
            <span className="text-[9px] text-muted">{labels[i]}</span>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-mint-600 font-semibold mt-2">↑ 28% vs last period</p>
    </div>
  );
}

// ── Review Queue Card ──────────────────────────────────────────────────────
function ReviewQueueCard({ note }: { note: any }) {
  const [previewing, setPreviewing] = useState(false);

  const handlePreview = async () => {
    setPreviewing(true);
    try {
      const { previewUrl } = await reviewApi.preview(note.id);
      window.open(previewUrl, '_blank');
    } catch (err: any) {
      toast.error(err.message ?? 'Preview failed.');
    } finally {
      setPreviewing(false);
    }
  };

  return (
    <div className="card border-l-4 border-l-yellow-400">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-[13px] font-semibold text-primary">{note.title}</p>
          <p className="text-[11px] text-muted">{note.uploader?.name ?? 'Student'} · {note.subject?.name ?? 'Subject'}</p>
        </div>
        <span className="badge-pending shrink-0">Pending</span>
      </div>
      <p className="text-[11px] text-secondary leading-relaxed line-clamp-2 mb-3">{note.description}</p>
      <div className="flex gap-2">
        <Link href={`/review`} className="btn-primary text-xs py-1.5 px-3">Review</Link>
        <button
          onClick={handlePreview}
          disabled={previewing}
          className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1 disabled:opacity-50"
        >
          {previewing && <span className="w-2.5 h-2.5 border border-mint-600/30 border-t-mint-600 rounded-full animate-spin" />}
          Preview
        </button>
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────
function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
}

// Mock data fallbacks
const MOCK_PENDING = [
  { id: 'p1', title: 'Quantum Mechanics — Wave-Particle Duality', description: 'Covers double slit experiment and Heisenberg uncertainty.', uploader: { name: 'Nisha Patel' }, subject: { name: 'Physics' } },
  { id: 'p2', title: 'Computer Networks — OSI vs TCP/IP Model',   description: 'Comparison of both networking models with layer breakdown.', uploader: { name: 'Vikram Singh' }, subject: { name: 'Computer Science' } },
];
const MOCK_LECTURES = [
  { id: 'l1', title: 'Database Systems — Normalisation (1NF–BCNF)', description: 'Lecture notes covering normalisation with worked examples.', status: 'APPROVED', noteType: 'TEACHER_LECTURE', subject: { name: 'Data Science', color: '#ffe0a0' }, uploader: { name: 'Prof. Anjali Mehta', role: 'TEACHER' }, tags: [{ id: 't1', name: 'DBMS' }, { id: 't2', name: 'SQL' }], averageRating: 4.8, ratingCount: 42, commentCount: 8, downloadCount: 521, fileMimeType: 'application/pdf', fileSizeBytes: 3145728, publishedAt: new Date(Date.now() - 1000*60*60*24*21).toISOString(), createdAt: new Date().toISOString() },
];
const MOCK_USERS = [
  { id: 'u1', name: 'Samriddhi Roy', email: 'samriddhi@student.edu', role: 'student', status: 'active', uploads: 4 },
  { id: 'u2', name: 'Riya Sharma',   email: 'riya@student.edu',      role: 'student', status: 'active', uploads: 8 },
  { id: 'u3', name: 'Prof. Anjali',  email: 'anjali@techno.edu',     role: 'teacher', status: 'active', uploads: 23 },
  { id: 'u4', name: 'Vikram Singh',  email: 'vikram@student.edu',    role: 'student', status: 'suspended', uploads: 2 },
];

// ── Page ───────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuthStore();
  if (!user) return null;

  return (
    <AppShell rightPanel={<RightPanel />}>
      {user.role === 'STUDENT' && <StudentDashboard user={user} />}
      {user.role === 'TEACHER' && <TeacherDashboard name={user.name} />}
      {user.role === 'ADMIN'   && <AdminDashboard />}
    </AppShell>
  );
}
