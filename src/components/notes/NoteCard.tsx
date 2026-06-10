'use client';
// src/components/notes/NoteCard.tsx

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Star, Download, Bookmark, BookmarkCheck, FileText, Clock, User, Tag } from 'lucide-react';
import type { NoteListItem } from '@/types';
import { formatDistanceToNow } from 'date-fns';

const SUBJECT_COLORS: Record<string, { bg: string; text: string }> = {
  'Computer Science': { bg: 'bg-lavender-50', text: 'text-lavender-600' },
  'Mathematics':       { bg: 'bg-aqua-50',     text: 'text-aqua-600' },
  'Physics':           { bg: 'bg-mint-50',      text: 'text-mint-600' },
  'Data Science':      { bg: 'bg-yellow-50',    text: 'text-yellow-600' },
  'Networks':          { bg: 'bg-pink-50',      text: 'text-pink-500' },
  'Algorithms':        { bg: 'bg-orange-50',    text: 'text-orange-500' },
};

function getSubjectStyle(name: string) {
  return SUBJECT_COLORS[name] ?? { bg: 'bg-surface-2', text: 'text-secondary' };
}

function StarRating({ value, count }: { value: number; count: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={11}
          className={i <= Math.round(value) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}
        />
      ))}
      <span className="text-[11px] text-muted ml-0.5">{value.toFixed(1)}</span>
      {count > 0 && <span className="text-[10px] text-muted">({count})</span>}
    </div>
  );
}

function StatusBadge({ status }: { status: NoteListItem['status'] }) {
  const map = {
    APPROVED:       'badge-approved',
    PENDING_REVIEW: 'badge-pending',
    REJECTED:       'badge-rejected',
    REMOVED:        'badge-removed',
  };
  const labels = {
    APPROVED: 'Approved',
    PENDING_REVIEW: 'Pending',
    REJECTED: 'Rejected',
    REMOVED: 'Removed',
  };
  return <span className={map[status]}>{labels[status]}</span>;
}

interface NoteCardProps {
  note: NoteListItem;
  onBookmark?: (id: string, current: boolean) => void;
  compact?: boolean;
}

export function NoteCard({ note, onBookmark, compact = false }: NoteCardProps) {
  const style = getSubjectStyle(note.subject.name);
  const timeAgo = note.publishedAt
    ? formatDistanceToNow(new Date(note.publishedAt), { addSuffix: true })
    : formatDistanceToNow(new Date(note.createdAt), { addSuffix: true });

  const fileIcon =
    note.fileMimeType === 'application/pdf' ? '📄'
    : note.fileMimeType.includes('word') ? '📝'
    : note.fileMimeType.includes('presentation') ? '📊'
    : '🖼️';

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: '0 8px 28px rgba(0,80,60,0.12)' }}
      transition={{ duration: 0.2 }}
      className="card cursor-pointer group relative overflow-hidden"
    >
      {/* Teacher badge stripe */}
      {note.noteType === 'TEACHER_LECTURE' && (
        <div className="absolute top-0 left-0 right-0 h-0.5 gradient-lavender" />
      )}

      <Link href={`/browse/${note.id}`} className="block">
        {/* Header */}
        <div className="flex items-start justify-between mb-2.5 gap-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${style.bg} ${style.text}`}>
            {note.subject.name}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {note.noteType === 'TEACHER_LECTURE' && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-lavender-50 text-lavender-400">
                LECTURE
              </span>
            )}
            <StatusBadge status={note.status} />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-[13px] font-semibold text-primary mb-1.5 leading-snug line-clamp-2 group-hover:text-mint-600 transition-colors">
          {note.title}
        </h3>

        {/* Description */}
        {!compact && (
          <p className="text-[11px] text-secondary leading-relaxed line-clamp-2 mb-3">
            {note.description}
          </p>
        )}

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted mb-2.5">
          <span className="flex items-center gap-1">
            <User size={10} />
            {note.uploader?.name ?? 'Unknown User'}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={10} />
            {timeAgo}
          </span>
          {note.status === 'APPROVED' && (
            <span className="flex items-center gap-1">
              <Download size={10} />
              {note.downloadCount.toLocaleString()}
            </span>
          )}
          <span className="flex items-center gap-1">
            {fileIcon} {(note.fileSizeBytes / 1024 / 1024).toFixed(1)} MB
          </span>
        </div>

        {/* Rating */}
        {note.status === 'APPROVED' && note.ratingCount > 0 && (
          <div className="mb-2.5">
            <StarRating value={note.averageRating} count={note.ratingCount} />
          </div>
        )}

        {/* Tags */}
        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {note.tags.slice(0, 3).map((tag) => (
              <span key={tag.id} className="flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-surface-2 border border-soft text-muted">
                <Tag size={8} />
                {tag.name}
              </span>
            ))}
            {note.tags.length > 3 && (
              <span className="text-[10px] text-muted px-1">+{note.tags.length - 3}</span>
            )}
          </div>
        )}
      </Link>

      {/* Bookmark button */}
      {onBookmark && note.status === 'APPROVED' && (
        <button
          onClick={(e) => {
            e.preventDefault();
            onBookmark(note.id, note.isBookmarked ?? false);
          }}
          className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-surface border border-soft text-muted hover:text-mint-600 hover:border-mint-200 transition-all opacity-0 group-hover:opacity-100"
          title={note.isBookmarked ? 'Remove bookmark' : 'Bookmark'}
        >
          {note.isBookmarked
            ? <BookmarkCheck size={14} className="text-mint-600" />
            : <Bookmark size={14} />}
        </button>
      )}
    </motion.div>
  );
}

// ── List variant (compact row) ──────────────────────────────────────────────
export function NoteRow({ note }: { note: NoteListItem }) {
  const style = getSubjectStyle(note.subject.name);
  return (
    <Link href={`/browse/${note.id}`}>
      <motion.div
        whileHover={{ backgroundColor: 'var(--surface-2)' }}
        className="flex items-center gap-3 p-3 rounded-xl border border-soft cursor-pointer transition-colors mb-2"
      >
        <div className="w-9 h-9 rounded-xl bg-surface-2 border border-soft flex items-center justify-center text-lg shrink-0">
          {note.fileMimeType === 'application/pdf' ? '📄' : '📝'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-primary truncate">{note.title}</p>
          <p className="text-[11px] text-muted">{note.subject.name} · {note.uploader?.name ?? 'Unknown User'}</p>
        </div>
        <StatusBadge status={note.status} />
        {note.status === 'APPROVED' && (
          <span className="text-[11px] text-muted hidden sm:flex items-center gap-1">
            <Download size={11} /> {note.downloadCount}
          </span>
        )}
        <ChevronRight size={14} className="text-muted shrink-0" />
      </motion.div>
    </Link>
  );
}

function ChevronRight({ size, className }: { size: number; className: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
