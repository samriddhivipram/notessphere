'use client';
// src/app/(app)/requests/page.tsx

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ThumbsUp, CheckCircle, X, HelpCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { requestsApi, subjectsApi } from '@/lib/apiClient';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

function NewRequestModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: () => void }) {
  const [form, setForm] = useState({ title: '', description: '', subjectId: '' });
  const [loading, setLoading] = useState(false);

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => subjectsApi.list(),
  });

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Please enter a title.'); return; }
    if (form.title.trim().length < 5) { toast.error('Title must be at least 5 characters.'); return; }
    setLoading(true);
    try {
      await requestsApi.create({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        subjectId: form.subjectId || undefined,
      });
      toast.success('Request submitted! Others can vote for it.');
      onSubmit();
    } catch (err: any) {
      toast.error(err.message ?? 'Submission failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="card max-w-md w-full shadow-soft-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-bold text-primary">Request a Note</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted hover:bg-surface-2"><X size={16} /></button>
        </div>
        <form onSubmit={handle} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1.5">Note Title / Topic *</label>
            <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})}
              className="form-input" placeholder="e.g. Quantum Computing basics for CS students" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1.5">Subject</label>
            <select value={form.subjectId} onChange={e => setForm({...form, subjectId: e.target.value})} className="form-input">
              <option value="">Select a subject…</option>
              {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1.5">Description <span className="text-muted font-normal">(optional)</span></label>
            <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
              className="form-input resize-none" rows={3}
              placeholder="Describe specifically what you need — topics, format, depth of coverage…" />
          </div>
          <div className="flex gap-2.5 pt-1">
            <button type="button" onClick={onClose} className="btn-outline flex-1 py-2.5">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 py-2.5 flex items-center justify-center gap-2 disabled:opacity-60">
              {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Submit Request
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function RequestCard({ req, onVote }: { req: any; onVote: () => void }) {
  const { user } = useAuthStore();
  const [voting, setVoting] = useState(false);
  const isFulfilled = req.status === 'FULFILLED';
  const timeAgo = new Date(req.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

  const handleVote = async () => {
    if (voting) return;
    setVoting(true);
    try {
      await requestsApi.vote(req.id);
      toast.success('Vote cast! +1');
      onVote();
    } catch (err: any) {
      toast.error(err.message ?? 'Voting failed.');
    } finally {
      setVoting(false);
    }
  };

  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className={`card ${isFulfilled ? 'opacity-75' : ''} hover:shadow-soft-hover transition-shadow`}>
      <div className="flex items-start gap-3">
        {/* Vote button */}
        <button onClick={handleVote} disabled={isFulfilled || voting}
          className={`flex flex-col items-center gap-0.5 p-2 rounded-xl border transition-all shrink-0 ${
            isFulfilled ? 'bg-surface-2 border-soft text-muted cursor-default'
              : 'bg-surface border-soft text-secondary hover:bg-mint-50 hover:border-mint-200 hover:text-mint-600 active:scale-95'
          }`}>
          {voting ? (
            <span className="w-3.5 h-3.5 border-2 border-mint-600/30 border-t-mint-600 rounded-full animate-spin" />
          ) : (
            <ThumbsUp size={15} />
          )}
          <span className="text-[11px] font-bold">{req.voteCount}</span>
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="text-[13px] font-semibold text-primary leading-snug">{req.title}</h3>
            <span className={isFulfilled ? 'badge-approved shrink-0' : 'badge-pending shrink-0'}>
              {isFulfilled ? 'Fulfilled' : 'Open'}
            </span>
          </div>

          {req.subject && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-lavender-50 text-lavender-600 uppercase inline-block mb-1.5">
              {req.subject?.name ?? req.subject}
            </span>
          )}

          {req.description && (
            <p className="text-[12px] text-secondary leading-relaxed line-clamp-2 mb-2">{req.description}</p>
          )}

          <div className="flex items-center gap-3 text-[11px] text-muted flex-wrap">
            <span>By {req.requestedBy?.name ?? 'Student'}</span>
            <span>·</span>
            <span>{timeAgo}</span>
            {isFulfilled && (
              <span className="flex items-center gap-1 text-mint-600 font-semibold">
                <CheckCircle size={11} /> Fulfilled
              </span>
            )}
          </div>
        </div>
      </div>

      {!isFulfilled && user?.role !== 'STUDENT' && (
        <div className="mt-3 pt-3 border-t border-soft flex gap-2">
          <button onClick={() => toast.success('Marked as fulfilled!')}
            className="btn-primary py-1.5 px-3 text-[11px] flex items-center gap-1.5">
            <CheckCircle size={12} /> Fulfill Request
          </button>
        </div>
      )}
      {!isFulfilled && user?.role === 'STUDENT' && (
        <div className="mt-3 pt-3 border-t border-soft">
          <button onClick={() => toast.success('Redirecting to upload — you can fulfill this request!')}
            className="btn-outline py-1.5 px-3 text-[11px] flex items-center gap-1.5">
            <Plus size={12} /> Upload a note to fulfill this
          </button>
        </div>
      )}
    </motion.div>
  );
}

export default function RequestsPage() {
  const [showModal, setShowModal] = useState(false);
  const [tab, setTab] = useState<'open' | 'fulfilled'>('open');
  const qc = useQueryClient();

  const { data: requestsData, isLoading, refetch } = useQuery({
    queryKey: ['requests'],
    queryFn: () => requestsApi.list({ pageSize: '50' }),
  });

  const requests = requestsData?.data ?? [];
  const displayed = requests.filter((r: any) => tab === 'open' ? r.status === 'OPEN' : r.status === 'FULFILLED');

  const handleVoteSuccess = () => {
    qc.invalidateQueries({ queryKey: ['requests'] });
  };

  const handleModalSubmit = () => {
    setShowModal(false);
    qc.invalidateQueries({ queryKey: ['requests'] });
  };

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold text-primary flex items-center gap-2">
            <HelpCircle size={22} className="text-mint-600" />
            Note Requests
          </h1>
          <p className="text-muted text-sm mt-0.5">Request notes you need or fulfill requests from fellow students.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary py-2 px-4 flex items-center gap-2 text-[13px]">
          <Plus size={15} /> New Request
        </button>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-soft mb-4">
        {([['open', `Open (${requests.filter((r: any) => r.status === 'OPEN').length})`], ['fulfilled', 'Fulfilled']] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 text-[12px] font-semibold border-b-2 transition-colors ${tab === key ? 'border-mint-600 text-mint-600' : 'border-transparent text-muted hover:text-secondary'}`}>
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="popLayout">
        {isLoading ? (
          <div className="text-center py-20 text-muted">
            <span className="w-6 h-6 border-2 border-mint-600/30 border-t-mint-600 rounded-full animate-spin inline-block mb-2" />
            <p className="text-[14px]">Loading requests…</p>
          </div>
        ) : displayed.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 text-muted">
            <HelpCircle size={40} className="mx-auto opacity-30 mb-3" />
            <p className="text-[14px]">No {tab} requests yet.</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {displayed.map((req: any) => <RequestCard key={req.id} req={req} onVote={handleVoteSuccess} />)}
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && <NewRequestModal onClose={() => setShowModal(false)} onSubmit={handleModalSubmit} />}
      </AnimatePresence>
    </AppShell>
  );
}
