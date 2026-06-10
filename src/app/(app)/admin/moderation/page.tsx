'use client';
// src/app/(app)/admin/moderation/page.tsx

import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Trash2, Eye, Shield, CheckCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import toast from 'react-hot-toast';

const MOCK_FLAGGED = [
  { id: 'f1', title: 'Copy-pasted Textbook Chapter 5', uploader: 'Vikram Singh', subject: 'Computer Science', flags: 3, reason: 'Copyright violation — appears to be scanned textbook pages', date: '2 days ago' },
];

const MOCK_PUBLISHED = [
  { id: 'n1', title: 'Operating Systems — Process Scheduling',       uploader: 'Samriddhi Roy',    subject: 'Computer Science',  downloads: 238, date: '5 days ago' },
  { id: 'n2', title: 'Linear Algebra — Eigenvalues & Eigenvectors',  uploader: 'Aryan Das',         subject: 'Mathematics',       downloads: 312, date: '1 week ago' },
  { id: 'n3', title: 'Database Systems — Normalisation',              uploader: 'Prof. Anjali Mehta',subject: 'Data Science',      downloads: 521, date: '3 weeks ago' },
  { id: 'n4', title: 'ML — Decision Trees & Random Forest',           uploader: 'Samriddhi Roy',    subject: 'Data Science',      downloads: 189, date: '5 days ago' },
];

export default function ModerationPage() {
  const [flagged, setFlagged] = useState(MOCK_FLAGGED);
  const [published, setPublished] = useState(MOCK_PUBLISHED);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const handleRemoveFlagged = (id: string) => {
    setFlagged(f => f.filter(x => x.id !== id));
    toast.success('Flagged note removed. Uploader notified.');
  };

  const handleDismissFlag = (id: string) => {
    setFlagged(f => f.filter(x => x.id !== id));
    toast.success('Flag dismissed. Note remains published.');
  };

  const handleRemovePublished = (id: string) => {
    if (!reason.trim()) { toast.error('Please enter a removal reason.'); return; }
    setPublished(p => p.filter(x => x.id !== id));
    setRemoveId(null);
    setReason('');
    toast.success('Note removed. Uploader notified by email.');
  };

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h1 className="text-[22px] font-bold text-primary flex items-center gap-2">
          <Shield size={22} className="text-mint-600" /> Content Moderation
        </h1>
        <p className="text-muted text-sm mt-0.5">Review flagged content and manage all published notes.</p>
      </motion.div>

      {/* Flagged section */}
      <h2 className="text-[15px] font-bold text-primary mb-3 flex items-center gap-2">
        <AlertTriangle size={16} className="text-red-500" />
        Flagged Content
        {flagged.length > 0 && <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-500 text-white">{flagged.length}</span>}
      </h2>

      {flagged.length === 0 ? (
        <div className="card text-center py-10 mb-6">
          <CheckCircle size={32} className="mx-auto text-mint-600 mb-2 opacity-60" />
          <p className="text-[14px] font-semibold text-primary">No flagged content</p>
          <p className="text-sm text-muted">All content is within policy guidelines.</p>
        </div>
      ) : (
        <div className="space-y-3 mb-6">
          {flagged.map(f => (
            <div key={f.id} className="card border-red-200 bg-red-50">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                  <AlertTriangle size={18} className="text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-semibold text-primary">{f.title}</p>
                      <p className="text-[11px] text-muted">{f.uploader} · {f.subject} · Flagged by {f.flags} users · {f.date}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-500 shrink-0">{f.flags} flags</span>
                  </div>
                  <p className="text-[12px] text-secondary mt-1.5 italic">&ldquo;{f.reason}&rdquo;</p>
                </div>
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-red-200">
                <button onClick={() => handleRemoveFlagged(f.id)}
                  className="btn-danger py-1.5 px-3 text-[11px] flex items-center gap-1.5">
                  <Trash2 size={12} /> Remove Note
                </button>
                <button onClick={() => toast.success('Preview opened')}
                  className="btn-outline py-1.5 px-3 text-[11px] flex items-center gap-1.5">
                  <Eye size={12} /> Preview
                </button>
                <button onClick={() => handleDismissFlag(f.id)}
                  className="py-1.5 px-3 text-[11px] rounded-xl bg-white border border-red-200 text-red-600 font-semibold hover:bg-red-50 transition-colors">
                  Dismiss Flag
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* All published notes */}
      <h2 className="text-[15px] font-bold text-primary mb-3">All Published Notes</h2>
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-surface-2 border-b border-soft">
              {['Title', 'Uploader', 'Subject', 'Downloads', 'Published', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-muted font-semibold text-[10px] uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {published.map(n => (
              <tr key={n.id} className="border-b border-soft last:border-0 hover:bg-surface-2 transition-colors">
                <td className="px-4 py-3 max-w-[200px]">
                  <p className="font-semibold text-primary truncate" title={n.title}>{n.title}</p>
                </td>
                <td className="px-4 py-3 text-muted">{n.uploader}</td>
                <td className="px-4 py-3">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lavender-50 text-lavender-600">{n.subject}</span>
                </td>
                <td className="px-4 py-3 text-secondary font-medium">{n.downloads}</td>
                <td className="px-4 py-3 text-muted whitespace-nowrap">{n.date}</td>
                <td className="px-4 py-3">
                  {removeId === n.id ? (
                    <div className="flex gap-1.5 items-center flex-wrap">
                      <input value={reason} onChange={e => setReason(e.target.value)}
                        className="form-input py-1 text-[11px] w-36" placeholder="Removal reason…" />
                      <button onClick={() => handleRemovePublished(n.id)}
                        className="btn-danger py-1 px-2 text-[11px]">Confirm</button>
                      <button onClick={() => setRemoveId(null)}
                        className="btn-outline py-1 px-2 text-[11px]">Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => setRemoveId(n.id)}
                      className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors" title="Remove note">
                      <Trash2 size={13} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
