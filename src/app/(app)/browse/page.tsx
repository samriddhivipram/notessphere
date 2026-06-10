'use client';
// src/app/(app)/browse/page.tsx

import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Grid3X3, List, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { NoteCard, NoteRow } from '@/components/notes/NoteCard';
import { SkeletonGrid } from '@/components/shared/SkeletonLoader';
import { notesApi, bookmarksApi, subjectsApi } from '@/lib/apiClient';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
const SORT_OPTIONS = [
  { value: 'publishedAt', label: 'Newest First' },
  { value: 'downloads',   label: 'Most Downloaded' },
  { value: 'rating',      label: 'Highest Rated' },
];

export default function BrowsePage() {
  const { user } = useAuthStore();
  const [query, setQuery]     = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [sortBy, setSortBy]   = useState('publishedAt');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage]       = useState(1);

  const { data: subjectsData = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => subjectsApi.list(),
  });

  const params: Record<string, string> = {
    pageSize: '12',
    page: page.toString(),
    sortBy,
    ...(query ? { q: query } : {}),
    ...(selectedSubjectId ? { subjectId: selectedSubjectId } : {}),
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['notes', 'browse', params],
    queryFn: () => notesApi.list(params),
    placeholderData: (prev) => prev,
  });

  const notes = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const handleBookmark = useCallback(async (id: string, isBookmarked: boolean) => {
    try {
      if (isBookmarked) {
        await bookmarksApi.remove(id);
        toast.success('Bookmark removed.');
      } else {
        await bookmarksApi.add(id);
        toast.success('Bookmarked!');
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  }, []);

  return (
    <AppShell>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h1 className="text-[22px] font-bold text-primary">Browse Notes</h1>
        <p className="text-muted text-sm mt-0.5">
          {total.toLocaleString()} notes available across all subjects
        </p>
      </motion.div>

      {/* Filters bar */}
      <div className="card p-4 mb-5">
        {/* Search */}
        <div className="flex items-center gap-2 bg-surface-2 border border-soft rounded-2xl px-3 py-2 mb-3 hover:border-medium transition-colors">
          <Search size={15} className="text-muted shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search notes by title, description, or tags…"
            className="bg-transparent text-sm text-primary outline-none w-full placeholder:text-muted"
          />
        </div>

        {/* Subject chips */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <button
            onClick={() => { setSelectedSubjectId(''); setPage(1); }}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all duration-200 border ${
              selectedSubjectId === ''
                ? 'bg-mint-50 border-mint-200 text-mint-600'
                : 'bg-surface border-soft text-secondary hover:bg-surface-2'
            }`}
          >
            All
          </button>
          {subjectsData.map((s: any) => (
            <button
              key={s.id}
              onClick={() => { setSelectedSubjectId(s.id); setPage(1); }}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all duration-200 border ${
                selectedSubjectId === s.id
                   ? 'bg-mint-50 border-mint-200 text-mint-600'
                  : 'bg-surface border-soft text-secondary hover:bg-surface-2'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        {/* Sort + view */}
        <div className="flex items-center gap-2 flex-wrap">
          <SlidersHorizontal size={14} className="text-muted" />
          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
            className="form-input py-1.5 text-[12px] max-w-[180px]"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          <div className="ml-auto flex items-center gap-1 bg-surface-2 border border-soft rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-surface shadow-soft text-mint-600' : 'text-muted'}`}
            >
              <Grid3X3 size={14} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-surface shadow-soft text-mint-600' : 'text-muted'}`}
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <SkeletonGrid count={8} />
      ) : notes.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16 text-muted">
          <div className="text-5xl mb-3">📭</div>
          <p className="text-[15px] font-semibold text-primary mb-1">No notes found</p>
          <p className="text-sm">Try adjusting your search or filters.</p>
        </motion.div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {notes.map((note: any, i: number) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.25 }}
            >
              <NoteCard note={note} onBookmark={user?.role === 'STUDENT' ? handleBookmark : undefined} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div>
          {notes.map((note: any, i: number) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <NoteRow note={note} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
            className="btn-outline py-1.5 px-3 text-sm disabled:opacity-40">
            ← Previous
          </button>
          <span className="text-[12px] text-muted px-2">Page {page} of {totalPages}</span>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="btn-outline py-1.5 px-3 text-sm disabled:opacity-40">
            Next →
          </button>
        </div>
      )}

      {isFetching && !isLoading && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-surface border border-soft shadow-soft-lg rounded-2xl px-4 py-2 text-[12px] text-secondary flex items-center gap-2">
          <span className="w-3 h-3 border-2 border-mint-600/30 border-t-mint-600 rounded-full animate-spin" />
          Loading…
        </div>
      )}
    </AppShell>
  );
}
