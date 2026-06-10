'use client';
// src/app/(app)/browse/[id]/page.tsx

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Download, Bookmark, BookmarkCheck, Share2, Star, MessageSquare,
  FileText, ArrowLeft, User, Clock, Tag, Shield, ExternalLink,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuthStore } from '@/store/authStore';
import { notesApi, bookmarksApi } from '@/lib/apiClient';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

function StarPicker({ value, onChange }: { value: number; onChange: (s: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <button key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)} onClick={() => onChange(i)}
          className="transition-transform hover:scale-110">
          <Star size={22} className={`transition-colors ${i <= (hover || value) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`} />
        </button>
      ))}
    </div>
  );
}

function CommentThread({ comment }: { comment: any }) {
  return (
    <div className={`py-3 border-b border-soft last:border-0 ${comment.isTeacher ? '' : ''}`}>
      {comment.isTeacher ? (
        <div className="teacher-comment">
          <p className="text-[9px] font-bold text-lavender-600 uppercase tracking-wider mb-1.5">Teacher Feedback</p>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-full bg-lavender-100 flex items-center justify-center text-lavender-600 text-[10px] font-bold shrink-0">
              {comment.author?.name?.charAt(0) ?? 'T'}
            </div>
            <span className="text-[12px] font-semibold text-primary">{comment.author?.name}</span>
            <span className="text-[10px] text-muted">· {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
          </div>
          <p className="text-[12px] text-secondary leading-relaxed">{comment.text}</p>
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 rounded-full gradient-mint flex items-center justify-center text-white text-[10px] font-bold shrink-0">
              {comment.author?.name?.charAt(0) ?? 'S'}
            </div>
            <span className="text-[12px] font-semibold text-primary">{comment.author?.name}</span>
            <span className="text-[10px] text-muted">· {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
          </div>
          <p className="text-[12px] text-secondary leading-relaxed pl-8">{comment.text}</p>
        </div>
      )}
    </div>
  );
}

export default function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const [newComment, setNewComment] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [posting, setPosting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const { data: note, isLoading, error } = useQuery({
    queryKey: ['note', id],
    queryFn: () => notesApi.get(id),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <AppShell>
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 skeleton rounded" />
          <div className="h-64 skeleton rounded-2xl" />
          <div className="h-4 w-3/4 skeleton rounded" />
        </div>
      </AppShell>
    );
  }

  if (error || !note) {
    return (
      <AppShell>
        <div className="text-center py-24">
          <p className="text-[16px] font-bold text-primary mb-2">Note not found</p>
          <Link href="/browse" className="text-mint-600 text-sm hover:underline">← Back to Browse</Link>
        </div>
      </AppShell>
    );
  }

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await notesApi.download(note.id);
      window.open(res.downloadUrl, '_blank');
      toast.success('Download started!');
      qc.invalidateQueries({ queryKey: ['note', id] });
    } catch (err: any) {
      toast.error(err.message ?? 'Download failed.');
    } finally {
      setDownloading(false);
    }
  };

  const handleBookmark = async () => {
    try {
      if (note.isBookmarked) {
        await bookmarksApi.remove(note.id);
        toast.success('Bookmark removed.');
      } else {
        await bookmarksApi.add(note.id);
        toast.success('Bookmarked!');
      }
      qc.invalidateQueries({ queryKey: ['note', id] });
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleRate = async (stars: number) => {
    setUserRating(stars);
    try {
      await notesApi.rate(note.id, stars);
      toast.success(`Rated ${stars} star${stars > 1 ? 's' : ''}!`);
      qc.invalidateQueries({ queryKey: ['note', id] });
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setPosting(true);
    try {
      await notesApi.postComment(note.id, newComment.trim());
      setNewComment('');
      toast.success('Comment posted!');
      qc.invalidateQueries({ queryKey: ['note', id] });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setPosting(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const fileType = note.fileMimeType === 'application/pdf' ? 'PDF'
    : note.fileMimeType?.includes('word') ? 'DOCX'
    : note.fileMimeType?.includes('presentation') ? 'PPTX'
    : 'File';

  return (
    <AppShell>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[12px] text-muted mb-4">
        <Link href="/browse" className="hover:text-mint-600 transition-colors flex items-center gap-1">
          <ArrowLeft size={13} /> Browse
        </Link>
        <span>/</span>
        <span className="text-secondary truncate max-w-[280px]">{note.title}</span>
      </div>

      <div className="flex gap-6 flex-col xl:flex-row">
        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-4">

          {/* Header card */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
            <div className="flex items-start gap-3 mb-4">
              <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase`}
                style={{ background: note.subject?.color + '30', color: note.subject?.color }}>
                {note.subject?.name}
              </div>
              {note.noteType === 'TEACHER_LECTURE' && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-lavender-50 text-lavender-400">LECTURE</span>
              )}
              <span className={
                note.status === 'APPROVED' ? 'badge-approved' :
                note.status === 'PENDING_REVIEW' ? 'badge-pending' : 'badge-rejected'
              }>{note.status?.replace('_', ' ')}</span>
            </div>

            <h1 className="text-[20px] font-bold text-primary leading-snug mb-3">{note.title}</h1>
            <p className="text-[13px] text-secondary leading-relaxed mb-4">{note.description}</p>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-3 text-[12px] text-muted mb-4">
              <span className="flex items-center gap-1.5"><User size={12} />{note.uploader?.name}</span>
              <span className="flex items-center gap-1.5"><Clock size={12} />
                {note.publishedAt ? formatDistanceToNow(new Date(note.publishedAt), { addSuffix: true }) : 'Pending'}
              </span>
              <span className="flex items-center gap-1.5"><Download size={12} />{note.downloadCount} downloads</span>
              <span className="flex items-center gap-1.5">
                <FileText size={12} />{fileType} · {(note.fileSizeBytes / 1024 / 1024).toFixed(1)} MB
                {note.pageCount && ` · ${note.pageCount} pages`}
              </span>
            </div>

            {/* Tags */}
            {note.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {note.tags.map((t: any) => (
                  <span key={t.id} className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-surface-2 border border-soft text-muted">
                    <Tag size={9} /> {t.name}
                  </span>
                ))}
              </div>
            )}

            {/* Rejection feedback */}
            {note.status === 'REJECTED' && note.rejectionReason && (
              <div className="teacher-comment mb-4">
                <p className="text-[9px] font-bold text-lavender-600 uppercase tracking-wider mb-1">Rejection Feedback</p>
                <p className="text-[12px] text-secondary">{note.rejectionReason}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-2.5">
              {note.status === 'APPROVED' && (
                <button onClick={handleDownload} disabled={downloading}
                  className="btn-primary py-2.5 px-5 flex items-center gap-2 text-[13px] disabled:opacity-60">
                  {downloading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download size={15} />}
                  {downloading ? 'Generating URL…' : 'Download'}
                </button>
              )}
              <button onClick={handleBookmark} className="btn-outline py-2.5 px-4 flex items-center gap-2 text-[13px]">
                {note.isBookmarked ? <BookmarkCheck size={15} className="text-mint-600" /> : <Bookmark size={15} />}
                {note.isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button onClick={handleShare} className="btn-outline py-2.5 px-4 flex items-center gap-2 text-[13px]">
                <Share2 size={15} /> Share Link
              </button>
              {note.fileUrl && (
                <a href={note.fileUrl} target="_blank" rel="noopener noreferrer"
                  className="btn-outline py-2.5 px-4 flex items-center gap-2 text-[13px]">
                  <ExternalLink size={15} /> Preview
                </a>
              )}
            </div>
          </motion.div>

          {/* Preview placeholder */}
          {note.status === 'APPROVED' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.1 } }}
              className="card flex items-center justify-center h-48 bg-beige-100 border-dashed border-2 border-beige-200">
              <div className="text-center text-muted">
                <FileText size={40} className="mx-auto mb-2 opacity-30" />
                <p className="text-[13px] font-medium">Secure Preview</p>
                <p className="text-[11px]">Presigned URL valid for 10 minutes · {note.pageCount} pages</p>
              </div>
            </motion.div>
          )}

          {/* Rating */}
          {note.status === 'APPROVED' && user?.role === 'STUDENT' && note.uploader?.id !== user?.id && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.15 } }} className="card">
              <h3 className="text-[14px] font-bold text-primary mb-3 flex items-center gap-2">
                <Star size={15} className="text-yellow-400" /> Rate this Note
              </h3>
              <div className="flex items-center gap-4">
                <StarPicker value={note.userRating ?? userRating} onChange={handleRate} />
                {(note.userRating ?? userRating) > 0 && (
                  <span className="text-[12px] text-mint-600 font-semibold">Your rating: {note.userRating ?? userRating}★</span>
                )}
              </div>
              {note.ratingCount > 0 && (
                <p className="text-[11px] text-muted mt-2">
                  Average: {note.averageRating}★ from {note.ratingCount} rating{note.ratingCount !== 1 ? 's' : ''}
                </p>
              )}
            </motion.div>
          )}

          {/* Comments */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} className="card">
            <h3 className="text-[14px] font-bold text-primary mb-4 flex items-center gap-2">
              <MessageSquare size={15} className="text-mint-600" />
              Comments ({note.comments?.length ?? 0})
            </h3>

            {note.status === 'APPROVED' && (
              <form onSubmit={handleComment} className="mb-5">
                <textarea value={newComment} onChange={e => setNewComment(e.target.value)}
                  className="form-input resize-none mb-2" rows={3}
                  placeholder="Share your thoughts, questions, or feedback on this note…" />
                <button type="submit" disabled={posting || !newComment.trim()}
                  className="btn-primary py-2 px-4 text-[12px] flex items-center gap-2 disabled:opacity-60">
                  {posting && <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  Post Comment
                </button>
              </form>
            )}

            {note.comments?.length === 0 ? (
              <p className="text-[12px] text-muted text-center py-6">No comments yet. Be the first to comment!</p>
            ) : (
              <div>
                {note.comments?.map((c: any) => <CommentThread key={c.id} comment={c} />)}
              </div>
            )}
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="xl:w-64 space-y-4 shrink-0">
          {/* Uploader */}
          <div className="card">
            <h3 className="text-[12px] font-bold text-muted uppercase tracking-wide mb-3">Uploaded by</h3>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full gradient-mint flex items-center justify-center text-white font-bold shrink-0">
                {note.uploader?.name?.charAt(0)}
              </div>
              <div>
                <p className="text-[13px] font-semibold text-primary">{note.uploader?.name}</p>
                <span className={`role-${note.uploader?.role?.toLowerCase()}`}>{note.uploader?.role}</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="card space-y-2.5">
            <h3 className="text-[12px] font-bold text-muted uppercase tracking-wide mb-1">Note Stats</h3>
            {[
              ['Downloads', note.downloadCount],
              ['Views',     note.viewCount ?? 0],
              ['Rating',    `${note.averageRating}★ (${note.ratingCount})`],
              ['Comments',  note.commentCount ?? note.comments?.length ?? 0],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between text-[12px]">
                <span className="text-muted">{label}</span>
                <span className="font-semibold text-primary">{val}</span>
              </div>
            ))}
          </div>

          {/* Reviewer */}
          {note.reviewer && (
            <div className="card">
              <h3 className="text-[12px] font-bold text-muted uppercase tracking-wide mb-2 flex items-center gap-1">
                <Shield size={11} /> Reviewed by
              </h3>
              <p className="text-[13px] font-semibold text-primary">{note.reviewer.name}</p>
              <p className="text-[10px] text-muted mt-0.5">
                {note.reviewedAt ? formatDistanceToNow(new Date(note.reviewedAt), { addSuffix: true }) : ''}
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
