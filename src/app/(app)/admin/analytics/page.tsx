'use client';
// src/app/(app)/admin/analytics/page.tsx

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { Download, TrendingUp, Users, FileText, BarChart3 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatCard } from '@/components/dashboard/StatCard';
import { SkeletonStat } from '@/components/shared/SkeletonLoader';
import { adminApi } from '@/lib/apiClient';
import toast from 'react-hot-toast';

const COLORS = ['#1a9e70', '#9b7fe8', '#3cbbd6', '#f0c040', '#e05252', '#4dd4a0'];

const MOCK_DOWNLOADS = [
  { date: 'Jan 1',  downloads: 120 }, { date: 'Jan 7',  downloads: 180 },
  { date: 'Jan 14', downloads: 210 }, { date: 'Jan 21', downloads: 195 },
  { date: 'Jan 28', downloads: 240 }, { date: 'Feb 4',  downloads: 310 },
  { date: 'Feb 11', downloads: 280 }, { date: 'Feb 18', downloads: 350 },
  { date: 'Feb 25', downloads: 420 }, { date: 'Mar 4',  downloads: 390 },
  { date: 'Mar 11', downloads: 480 }, { date: 'Mar 18', downloads: 510 },
];

const MOCK_SUBJECTS = [
  { subject: 'Computer Science', count: 38 },
  { subject: 'Mathematics',      count: 22 },
  { subject: 'Data Science',     count: 18 },
  { subject: 'Physics',          count: 12 },
  { subject: 'Networks',         count: 10 },
];

export default function AnalyticsPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => adminApi.analytics(),
  });

  const handleExport = () => {
    const csv = [
      ['Metric', 'Value'],
      ['Total Users', analytics?.totalUsers ?? 342],
      ['Total Notes', analytics?.totalNotes ?? 1284],
      ['Total Downloads', analytics?.totalDownloads ?? 9200],
      ['Approval Rate', `${analytics?.approvalRate ?? 94}%`],
    ].map(r => r.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notessphere-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Analytics CSV exported!');
  };

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold text-primary">Analytics Dashboard</h1>
          <p className="text-muted text-sm mt-0.5">Platform metrics and insights</p>
        </div>
        <button onClick={handleExport} className="btn-outline py-2 px-4 flex items-center gap-2 text-[12px]">
          <Download size={14} /> Export CSV
        </button>
      </motion.div>

      {/* Stats */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
          {[0,1,2,3].map(i => <SkeletonStat key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
          <StatCard label="Total Users"    value={analytics?.totalUsers    ?? 342}   icon={<Users size={18} />}    trend="up"  trendLabel="+18 this week"  accent="mint"     index={0} />
          <StatCard label="Total Notes"    value={analytics?.totalNotes    ?? 1284}  icon={<FileText size={18} />} trend="up"  trendLabel="+47 this week"  accent="lavender" index={1} />
          <StatCard label="Downloads"      value={analytics?.totalDownloads ?? 9200} icon={<Download size={18} />} trend="up"  trendLabel="+840 this week" accent="aqua"     index={2} />
          <StatCard label="Approval Rate"  value={`${analytics?.approvalRate ?? 94}%`} icon={<TrendingUp size={18} />} trend="up" trendLabel="+2% this month" accent="yellow" index={3} />
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Downloads over time */}
        <div className="card">
          <h3 className="text-[14px] font-bold text-primary mb-4 flex items-center gap-2">
            <BarChart3 size={16} className="text-mint-600" />
            Downloads Over Time
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={analytics?.downloadsOverTime ?? MOCK_DOWNLOADS}>
              <defs>
                <linearGradient id="downloadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#1a9e70" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#1a9e70" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#7a9990' }} tickLine={false} axisLine={false} interval={2} />
              <YAxis tick={{ fontSize: 10, fill: '#7a9990' }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: '#1a2e28', border: 'none', borderRadius: 10, color: '#e8f5f0', fontSize: 11 }}
                cursor={{ stroke: '#a8f0d6', strokeWidth: 1 }}
              />
              <Area type="monotone" dataKey="downloads" stroke="#1a9e70" strokeWidth={2} fill="url(#downloadGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Notes by subject */}
        <div className="card">
          <h3 className="text-[14px] font-bold text-primary mb-4">Notes by Subject</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie
                  data={analytics?.notesBySubject ?? MOCK_SUBJECTS}
                  cx="50%" cy="50%"
                  innerRadius={45} outerRadius={75}
                  dataKey="count"
                  nameKey="subject"
                  stroke="none"
                >
                  {(analytics?.notesBySubject ?? MOCK_SUBJECTS).map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a2e28', border: 'none', borderRadius: 8, fontSize: 11, color: '#e8f5f0' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {(analytics?.notesBySubject ?? MOCK_SUBJECTS).slice(0, 5).map(({ subject, count }: any, i: number) => (
                <div key={subject} className="flex items-center gap-2 text-[11px]">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-secondary flex-1 truncate">{subject}</span>
                  <span className="font-bold text-primary">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Uploads bar chart */}
      <div className="card mb-4">
        <h3 className="text-[14px] font-bold text-primary mb-4">Monthly Upload Activity</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={[
            { month: 'Jan', uploads: 42, approved: 38 },
            { month: 'Feb', uploads: 58, approved: 54 },
            { month: 'Mar', uploads: 71, approved: 65 },
            { month: 'Apr', uploads: 65, approved: 61 },
            { month: 'May', uploads: 89, approved: 84 },
            { month: 'Jun', uploads: 102, approved: 97 },
          ]} barGap={4}>
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#7a9990' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#7a9990' }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: '#1a2e28', border: 'none', borderRadius: 8, fontSize: 11, color: '#e8f5f0' }} />
            <Bar dataKey="uploads"  fill="#b8eaf4" radius={[4, 4, 0, 0]} name="Uploaded" />
            <Bar dataKey="approved" fill="#1a9e70" radius={[4, 4, 0, 0]} name="Approved" />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-[11px] text-muted"><div className="w-2.5 h-2.5 rounded-sm bg-aqua-200" />Uploaded</div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted"><div className="w-2.5 h-2.5 rounded-sm bg-mint-600" />Approved</div>
        </div>
      </div>

      {/* Top Notes */}
      <div className="card">
        <h3 className="text-[14px] font-bold text-primary mb-4">Top Downloaded Notes</h3>
        <div className="space-y-2">
          {(analytics?.topNotes ?? MOCK_TOP_NOTES).map((n: any, i: number) => (
            <div key={n.id ?? i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-2 transition-colors">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0`}
                style={{ background: COLORS[i % COLORS.length] }}>
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-semibold text-primary truncate">{n.title}</p>
                <p className="text-[10px] text-muted">{n.subject?.name ?? n.subject} · {n.uploader?.name ?? n.uploader}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[12px] font-bold text-mint-600">{(n.downloadCount ?? n.downloads).toLocaleString()}</p>
                <p className="text-[10px] text-muted">downloads</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

const MOCK_TOP_NOTES = [
  { title: 'Database Systems — Normalisation (1NF–BCNF)', subject: 'Data Science',      uploader: 'Prof. Anjali Mehta', downloads: 521 },
  { title: 'Operating Systems — Process Scheduling',       subject: 'Computer Science',  uploader: 'Samriddhi Roy',      downloads: 238 },
  { title: 'Linear Algebra — Eigenvalues',                 subject: 'Mathematics',       uploader: 'Aryan Das',          downloads: 312 },
  { title: 'ML — Decision Trees & Random Forest',          subject: 'Data Science',      uploader: 'Samriddhi Roy',      downloads: 189 },
  { title: 'Computer Networks — TCP/IP Deep Dive',         subject: 'Computer Science',  uploader: 'Riya Sharma',        downloads: 174 },
];
