'use client';
// src/app/(app)/review/page.tsx

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Eye, Clock, FileText, User, Tag, AlertCircle, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SkeletonCard } from '@/components/shared/SkeletonLoader';
import { reviewApi } from '@/lib/apiClient';
import toast from 'react-hot-toast';

// ── Reject Modal ──────────────────────────────────────────────────────────
function RejectModal({ noteId, noteTitle, onClose, onDone }: {
  noteId: string; noteTitle: string; onClose: () => void; onDone: () => void;
}) {
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReject = async () => {
    if (feedback.trim().length < 20) {
      toast.error('Feedback must be at least 20 characters.');
      return;
    }
    setLoading(true);
    try {
      await reviewApi.reject(noteId, feedback.trim());
      toast.success('Note rejected. Feedback emailed to student.');
      onDone();
    } catch (err: any) {
      toast.error(err.message ?? 'Rejection failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="card max-w-lg w-full shadow-soft-lg"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-bold text-primary">Reject Note</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted hover:bg-surface-2"><X size={16} /></button>
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 mb-4">
          <AlertCircle size={15} className="text-red-500 mt-0.5 shrink-0" />
          <p className="text-[12px] text-red-600 leading-relaxed">
            Rejection feedback is <strong>mandatory</strong> and will be emailed directly to the student. Be specific and constructive so they can improve their submission.
          </p>
        </div>

        <p className="text-[12px] text-secondary mb-2 font-medium">Rejecting: <span className="text-primary font-semibold">&ldquo;{noteTitle}&rdquo;</span></p>

        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          className="form-input resize-none mb-1.5"
          rows={5}
          placeholder="Explain clearly why this note is being rejected and what the student needs to change. e.g. 'The content is copied from a textbook without attribution. Please rewrite in your own words and cite sources properly.'"
        />
        <div className="flex justify-between text-[10px] text-muted mb-4">
          <span>{feedback.length < 20 ? `${20 - feedback.length} more characters needed` : '✓ Minimum length met'}</span>
          <span>{feedback.length}/2000</span>
        </div>

        <div className="flex gap-2.5">
          <button onClick={onClose} className="btn-outline flex-1 py-2">Cancel</button>
          <button
            onClick={handleReject}
            disabled={loading || feedback.trim().length < 20}
            className="btn-danger flex-1 py-2 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            Reject & Notify Student
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function QueueItem({ note, onApprove, onReject }: { note: any; onApprove: (id: string) => void; onReject: (note: any) => void }) {
  const [previewing, setPreviewing] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const handleApprove = async () => {
    setApprovingId(note.id);
    try {
      await reviewApi.approve(note.id);
      toast.success('Note approved and published!');
      onApprove(note.id);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setApprovingId(null);
    }
  };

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
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
      className="card border-l-4 border-l-yellow-400 hover:shadow-soft-hover transition-shadow">
      {/* Header row */}
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-yellow-50 flex items-center justify-center shrink-0">
          <FileText size={18} className="text-yellow-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-primary leading-snug">{note.title}</h3>
            <span className="badge-pending shrink-0">Pending</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-muted">
            <span className="flex items-center gap-1"><User size={10} />{note.uploader?.name ?? '—'}</span>
            <span className="flex items-center gap-1"><Clock size={10} />
              {new Date(note.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
            <span className="flex items-center gap-1"><FileText size={10} />{note.fileName}</span>
            <span>{(note.fileSizeBytes / 1024 / 1024).toFixed(1)} MB</span>
          </div>
        </div>
      </div>

      {/* Subject + Tags */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lavender-50 text-lavender-600 uppercase">
          {note.subject?.name}
        </span>
        {(note.tags ?? []).slice(0, 4).map((t: any) => (
          <span key={t.id} className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full bg-surface-2 border border-soft text-muted">
            <Tag size={8} /> {t.name}
          </span>
        ))}
      </div>

      {/* Description */}
      <p className="text-[12px] text-secondary leading-relaxed line-clamp-2 mb-4">{note.description}</p>

      {/* Actions */}
      <div className="flex gap-2.5 flex-wrap">
        <button
          onClick={handleApprove}
          disabled={!!approvingId}
          className="btn-primary py-2 px-4 flex items-center gap-2 text-[12px] disabled:opacity-50"
        >
          {approvingId === note.id
            ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <CheckCircle size={14} />}
          Approve & Publish
        </button>
        <button
          onClick={() => onReject(note)}
          className="btn-danger py-2 px-4 flex items-center gap-2 text-[12px]"
        >
          <XCircle size={14} /> Reject
        </button>
        <button
          onClick={handlePreview}
          disabled={previewing}
          className="btn-outline py-2 px-4 flex items-center gap-2 text-[12px] disabled:opacity-50"
        >
          {previewing ? (
            <span className="w-3.5 h-3.5 border-2 border-mint-600/30 border-t-mint-600 rounded-full animate-spin" />
          ) : (
            <Eye size={14} />
          )}
          Preview File
        </button>
      </div>
    </motion.div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────
export default function ReviewQueuePage() {
  const qc = useQueryClient();
  const [rejectTarget, setRejectTarget] = useState<any>(null);
  const [tab, setTab] = useState<'pending' | 'reviewed'>('pending');

  const { data, isLoading } = useQuery({
    queryKey: ['review', 'queue', { pageSize: '20' }],
    queryFn: () => reviewApi.queue({ pageSize: '20' }),
  });

  const notes = data?.data ?? [];
  const total = data?.total ?? 0;

  const handleApproved = () => qc.invalidateQueries({ queryKey: ['review'] });
  const handleRejected = () => {
    setRejectTarget(null);
    qc.invalidateQueries({ queryKey: ['review'] });
  };

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h1 className="text-[22px] font-bold text-primary">Review Queue</h1>
        <p className="text-muted text-sm mt-0.5">
          {total} student note{total !== 1 ? 's' : ''}
        </p>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-soft mb-5">
        {(['pending', 'reviewed'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-[12px] font-semibold border-b-2 transition-colors capitalize ${tab === t ? 'border-mint-600 text-mint-600' : 'border-transparent text-muted hover:text-secondary'
              }`}
          >
            {t === 'pending' ? `Pending (${total})` : 'Reviewed'}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === 'pending' && (
        <>
          {isLoading ? (
            <div className="space-y-4">{[0, 1, 2].map(i => <SkeletonCard key={i} />)}</div>
          ) : notes.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
              <div className="text-5xl mb-3">✅</div>
              <h3 className="text-[16px] font-bold text-primary mb-1">All caught up!</h3>
              <p className="text-muted text-sm">No student notes are currently awaiting review.</p>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-4">
                {notes.map((note: any) => (
                  <QueueItem key={note.id} note={note} onApprove={handleApproved} onReject={setRejectTarget} />
                ))}
              </div>
            </AnimatePresence>
          )}
        </>
      )}

      {tab === 'reviewed' && (
        <div className="text-center py-20 text-muted">
          <div className="text-5xl mb-3">📋</div>
          <p className="text-[14px]">Recently reviewed notes will appear here.</p>
        </div>
      )}

      {/* Reject Modal */}
      <AnimatePresence>
        {rejectTarget && (
          <RejectModal
            noteId={rejectTarget.id}
            noteTitle={rejectTarget.title}
            onClose={() => setRejectTarget(null)}
            onDone={handleRejected}
          />
        )}
      </AnimatePresence>
    </AppShell>
  );
}
