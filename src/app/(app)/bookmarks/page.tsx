'use client';
// src/app/(app)/bookmarks/page.tsx

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Bookmark, BookmarkX } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { NoteCard } from '@/components/notes/NoteCard';
import { SkeletonGrid } from '@/components/shared/SkeletonLoader';
import { bookmarksApi } from '@/lib/apiClient';
import toast from 'react-hot-toast';

export default function BookmarksPage() {
  const qc = useQueryClient();

  const { data: bookmarks, isLoading } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => bookmarksApi.list(),
  });

  const handleRemove = async (noteId: string) => {
    try {
      await bookmarksApi.remove(noteId);
      qc.invalidateQueries({ queryKey: ['bookmarks'] });
      toast.success('Bookmark removed.');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const notes = (bookmarks ?? []).map((b: any) => b.note ?? b);

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h1 className="text-[22px] font-bold text-primary flex items-center gap-2">
          <Bookmark size={22} className="text-mint-600" />
          Bookmarks
        </h1>
        <p className="text-muted text-sm mt-0.5">
          {notes.length} note{notes.length !== 1 ? 's' : ''} saved for later.
        </p>
      </motion.div>

      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : notes.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
          <BookmarkX size={48} className="mx-auto text-muted opacity-30 mb-4" />
          <h3 className="text-[16px] font-bold text-primary mb-2">No bookmarks yet</h3>
          <p className="text-sm text-muted">
            Browse notes and click the bookmark icon to save them here for quick access.
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {notes.map((note: any, i: number) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <NoteCard
                note={{ ...note, isBookmarked: true }}
                onBookmark={() => handleRemove(note.id)}
              />
            </motion.div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
