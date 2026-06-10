'use client';
// src/app/(app)/upload/page.tsx

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudUpload, File, X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuthStore } from '@/store/authStore';
import { notesApi, subjectsApi } from '@/lib/apiClient';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const ALLOWED_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'image/png', 'image/jpeg'];
const MAX_SIZE = 50 * 1024 * 1024;

export default function UploadPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const isTeacher = user?.role === 'TEACHER';

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [form, setForm] = useState({ title: '', description: '', subjectId: '', tags: '' });
  const [uploading, setUploading] = useState(false);
  const [uploadDone, setUploadDone] = useState(false);

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => subjectsApi.list(),
  });

  const onDrop = useCallback((accepted: File[], rejected: any[]) => {
    setFileError('');
    if (rejected.length > 0) {
      const reason = rejected[0].errors[0]?.message ?? 'Invalid file.';
      setFileError(reason);
      return;
    }
    if (accepted.length > 0) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    },
    maxSize: MAX_SIZE,
    maxFiles: 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file to upload.'); return; }
    if (!form.title.trim()) { toast.error('Please enter a title.'); return; }
    if (!form.description.trim()) { toast.error('Please enter a description.'); return; }
    if (!form.subjectId) { toast.error('Please select a subject.'); return; }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('subjectId', form.subjectId);
      if (form.tags.trim()) fd.append('tags', form.tags.trim());

      await notesApi.upload(fd);
      setUploadDone(true);
      toast.success(isTeacher ? 'Lecture note published!' : 'Note submitted for review!');
      setTimeout(() => router.push('/dashboard'), 2000);
    } catch (err: any) {
      toast.error(err.message ?? 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  if (uploadDone) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }}>
            <div className="w-20 h-20 rounded-full bg-mint-50 flex items-center justify-center mx-auto mb-5">
              <CheckCircle size={40} className="text-mint-600" />
            </div>
            <h2 className="text-[20px] font-bold text-primary mb-2">
              {isTeacher ? 'Lecture Note Published!' : 'Note Submitted!'}
            </h2>
            <p className="text-muted text-sm">
              {isTeacher
                ? 'Your lecture note is now publicly accessible to all students.'
                : 'Your note has been added to the review queue. A teacher will review it soon.'}
            </p>
            <p className="text-[12px] text-muted mt-3">Redirecting to dashboard…</p>
          </motion.div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h1 className="text-[22px] font-bold text-primary">
          {isTeacher ? 'Upload Lecture Note' : 'Upload Note'}
        </h1>
        <p className="text-muted text-sm mt-0.5">
          {isTeacher
            ? 'Lecture notes are published immediately and indexed for search.'
            : 'Student notes are reviewed by a teacher before being made public.'}
        </p>
      </motion.div>

      {/* Info banner */}
      <div className={`flex items-start gap-3 p-4 rounded-2xl border mb-5 ${isTeacher ? 'bg-mint-50 border-mint-200' : 'bg-yellow-50 border-yellow-200'}`}>
        <Info size={16} className={isTeacher ? 'text-mint-600 mt-0.5 shrink-0' : 'text-yellow-600 mt-0.5 shrink-0'} />
        <p className={`text-[12px] leading-relaxed ${isTeacher ? 'text-mint-600' : 'text-yellow-700'}`}>
          {isTeacher
            ? 'As a teacher, your notes are published directly without a review step and will be visible to all students immediately.'
            : 'Your note will be placed in the review queue and reviewed by a teacher. You will receive an email notification with the outcome, usually within 1–3 business days.'}
        </p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Drop zone */}
          <div>
            <label className="block text-xs font-semibold text-secondary mb-2">File *</label>
            <div
              {...getRootProps()}
              className={`drop-zone p-10 ${isDragActive ? 'active' : ''}`}
            >
              <input {...getInputProps()} />
              <AnimatePresence mode="wait">
                {file ? (
                  <motion.div key="file" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-mint-50 border border-mint-200 flex items-center justify-center shrink-0">
                      <File size={22} className="text-mint-600" />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-sm font-semibold text-primary truncate">{file.name}</p>
                      <p className="text-[11px] text-muted">{(file.size / 1024 / 1024).toFixed(2)} MB · {file.type}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setFile(null); }}
                      className="p-1.5 rounded-lg text-muted hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <CloudUpload size={40} className="mx-auto text-muted mb-3" />
                    <p className="text-[13px] font-semibold text-secondary mb-1">
                      {isDragActive ? 'Drop it here!' : 'Drag & drop your file here'}
                    </p>
                    <p className="text-[11px] text-muted">or click to browse · PDF, DOCX, PPTX, PNG, JPG · Max 50 MB</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {fileError && (
              <p className="flex items-center gap-1.5 text-[11px] text-red-500 mt-1.5">
                <AlertCircle size={12} /> {fileError}
              </p>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1.5">Note Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="form-input"
              placeholder="e.g. Computer Networks — OSI Model explained"
              maxLength={200}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1.5">Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="form-input resize-none"
              rows={3}
              placeholder="Briefly describe what topics this note covers, which course it is for, and who would benefit from it…"
              maxLength={1000}
            />
            <p className="text-[10px] text-muted text-right mt-0.5">{form.description.length}/1000</p>
          </div>

          {/* Subject + Tags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1.5">Subject *</label>
              <select
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                className="form-input"
              >
                <option value="">Select a subject…</option>
                {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1.5">Topic Tags <span className="text-muted font-normal">(optional)</span></label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className="form-input"
                placeholder="e.g. OSI, TCP/IP, Networking"
              />
              <p className="text-[10px] text-muted mt-0.5">Comma-separated tags</p>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={uploading}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-[14px] disabled:opacity-60"
          >
            {uploading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <CloudUpload size={17} />
                {isTeacher ? 'Publish Lecture Note' : 'Submit for Review'}
              </>
            )}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
