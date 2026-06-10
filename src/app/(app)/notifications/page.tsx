'use client';
// src/app/(app)/notifications/page.tsx

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, MessageSquare, Download, HelpCircle, Star, Bell, Check } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';

const MOCK_NOTIFS = [
  { id: '1', type: 'approval', title: 'Your note was approved!', body: 'ML — Decision Trees & Random Forest has been approved by Prof. Anjali Mehta and is now publicly accessible.', time: '2 hours ago', isNew: true, icon: CheckCircle, color: 'text-mint-600', bg: 'bg-mint-50' },
  { id: '2', type: 'comment',  title: 'New comment on your note', body: 'Riya Sharma: "Great notes! Very helpful for the exams. Could you add examples for XGBoost?"', time: '4 hours ago', isNew: true, icon: MessageSquare, color: 'text-aqua-600', bg: 'bg-aqua-50' },
  { id: '3', type: 'download', title: 'Note downloaded', body: 'Aryan Das downloaded your note: OS — Process Scheduling.', time: 'Yesterday', isNew: false, icon: Download, color: 'text-lavender-600', bg: 'bg-lavender-50' },
  { id: '4', type: 'request',  title: 'New note request', body: 'Someone requested: Digital Signal Processing notes. 8 students have voted for it.', time: '2 days ago', isNew: false, icon: HelpCircle, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  { id: '5', type: 'rating',   title: 'New 5-star rating', body: 'Your note received a 5-star rating! Average is now 4.5 ⭐', time: '3 days ago', isNew: false, icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-50' },
  { id: '6', type: 'approval', title: 'Lecture note feedback', body: 'Prof. Anjali left academic feedback on OS — Process Scheduling.', time: '4 days ago', isNew: false, icon: CheckCircle, color: 'text-mint-600', bg: 'bg-mint-50' },
];

export default function NotificationsPage() {
  const [tab, setTab] = useState<'all' | 'unread'>('all');
  const [notifs, setNotifs] = useState(MOCK_NOTIFS);

  const displayed = tab === 'unread' ? notifs.filter(n => n.isNew) : notifs;
  const unreadCount = notifs.filter(n => n.isNew).length;

  const markAllRead = () => setNotifs(n => n.map(x => ({ ...x, isNew: false })));
  const markRead = (id: string) => setNotifs(n => n.map(x => x.id === id ? { ...x, isNew: false } : x));

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold text-primary flex items-center gap-2">
            Notifications
            {unreadCount > 0 && <span className="text-[12px] font-bold px-2 py-0.5 rounded-full bg-mint-600 text-white">{unreadCount}</span>}
          </h1>
          <p className="text-muted text-sm mt-0.5">Stay updated on your notes and platform activity.</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-outline py-2 px-4 flex items-center gap-2 text-[12px]">
            <Check size={14} /> Mark all read
          </button>
        )}
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-soft mb-4">
        {([['all', 'All'], ['unread', `Unread (${unreadCount})`]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 text-[12px] font-semibold border-b-2 transition-colors ${tab === key ? 'border-mint-600 text-mint-600' : 'border-transparent text-muted hover:text-secondary'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Notification list */}
      {displayed.length === 0 ? (
        <div className="text-center py-20">
          <Bell size={40} className="mx-auto text-muted mb-3 opacity-40" />
          <p className="text-[14px] font-semibold text-primary mb-1">All caught up!</p>
          <p className="text-sm text-muted">No unread notifications.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayed.map((n, i) => {
            const Icon = n.icon;
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => markRead(n.id)}
                className={`flex gap-3 p-4 rounded-2xl border transition-all cursor-pointer ${
                  n.isNew ? 'bg-surface border-border-2 shadow-soft' : 'bg-surface-2 border-soft'
                } hover:shadow-soft-hover`}
              >
                <div className={`w-9 h-9 rounded-full ${n.bg} flex items-center justify-center shrink-0`}>
                  <Icon size={17} className={n.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold text-primary">{n.title}</p>
                    {n.isNew && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-mint-600 text-white shrink-0">NEW</span>}
                  </div>
                  <p className="text-[12px] text-secondary leading-relaxed mt-0.5">{n.body}</p>
                  <p className="text-[10px] text-muted mt-1.5">{n.time}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
