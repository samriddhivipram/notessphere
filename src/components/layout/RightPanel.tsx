'use client';
// src/components/layout/RightPanel.tsx

import { motion } from 'framer-motion';
import { Bell, TrendingUp, BookOpen, Clock } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const MOCK_NOTIFICATIONS = [
  { id: '1', title: 'Note approved!', body: 'ML — Decision Trees is now public.', time: '2h ago', isNew: true },
  { id: '2', title: 'New comment',    body: 'Aryan commented on your OS notes.', time: '4h ago', isNew: true },
  { id: '3', title: 'Downloaded',     body: 'Riya Sharma downloaded your note.',  time: 'Yesterday', isNew: false },
  { id: '4', title: 'Note request',   body: '8 students want DSP notes.',          time: '2d ago',   isNew: false },
];

const MOCK_PROGRESS = [
  { subject: 'Computer Science', pct: 75 },
  { subject: 'Mathematics',      pct: 60 },
  { subject: 'Data Science',     pct: 85 },
];

export function RightPanel() {
  const { user } = useAuthStore();

  return (
    <div className="flex flex-col gap-4">
      {/* Notifications */}
      <motion.div
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <h3 className="text-[13px] font-bold text-primary flex items-center gap-2 mb-3">
          <Bell size={15} className="text-mint-600" />
          Recent Activity
        </h3>
        <div className="space-y-0">
          {MOCK_NOTIFICATIONS.map((n, i) => (
            <div key={n.id} className={`flex gap-2.5 py-2.5 ${i < MOCK_NOTIFICATIONS.length - 1 ? 'border-b border-soft' : ''} cursor-pointer hover:opacity-80 transition-opacity`}>
              <div className={`mt-1.5 shrink-0 ${n.isNew ? 'notif-unread' : 'notif-read'}`} />
              <div>
                <p className="text-[12px] font-semibold text-primary leading-tight">{n.title}</p>
                <p className="text-[11px] text-secondary leading-snug mt-0.5">{n.body}</p>
                <p className="text-[10px] text-muted mt-0.5">{n.time}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Study Progress */}
      <motion.div
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15 }}
        className="card"
      >
        <h3 className="text-[13px] font-bold text-primary flex items-center gap-2 mb-3">
          <TrendingUp size={15} className="text-mint-600" />
          Study Progress
        </h3>
        <div className="space-y-3">
          {MOCK_PROGRESS.map(({ subject, pct }) => (
            <div key={subject}>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-secondary font-medium">{subject}</span>
                <span className="text-mint-600 font-bold">{pct}%</span>
              </div>
              <div className="progress-bar">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <h3 className="text-[13px] font-bold text-primary flex items-center gap-2 mb-3">
          <BookOpen size={15} className="text-mint-600" />
          Quick Stats
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Uploads',   value: 4,  bg: 'bg-mint-50',     text: 'text-mint-600' },
            { label: 'Downloads', value: 47, bg: 'bg-lavender-50', text: 'text-lavender-600' },
            { label: 'Bookmarks', value: 12, bg: 'bg-aqua-50',     text: 'text-aqua-600' },
            { label: 'Ratings',   value: 3,  bg: 'bg-yellow-50',   text: 'text-yellow-600' },
          ].map(({ label, value, bg, text }) => (
            <div key={label} className={`${bg} rounded-xl p-2.5 text-center`}>
              <div className={`text-xl font-bold ${text}`}>{value}</div>
              <div className="text-[10px] text-muted font-medium mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Upcoming / Deadlines */}
      <motion.div
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.25 }}
        className="card"
      >
        <h3 className="text-[13px] font-bold text-primary flex items-center gap-2 mb-3">
          <Clock size={15} className="text-mint-600" />
          Pending Items
        </h3>
        <div className="space-y-2">
          {[
            { text: '1 note awaiting review', color: 'bg-yellow-400' },
            { text: '2 unread notifications', color: 'bg-mint-600' },
            { text: '3 new note requests',    color: 'bg-lavender-400' },
          ].map(({ text, color }) => (
            <div key={text} className="flex items-center gap-2.5 text-[12px] text-secondary">
              <div className={`w-2 h-2 rounded-full ${color} shrink-0`} />
              {text}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
