'use client';
// src/app/(app)/admin/subjects/page.tsx

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Plus, Trash2, Tag, FileText, X, AlertTriangle } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SkeletonTable } from '@/components/shared/SkeletonLoader';
import { subjectsApi } from '@/lib/apiClient';
import toast from 'react-hot-toast';

const PRESET_COLORS = [
  '#9b7fe8', // Computer Science (Lavender)
  '#3cbbd6', // Mathematics (Aqua)
  '#1a9e70', // Physics (Mint)
  '#c47d00', // Data Science (Gold)
  '#d64d7a', // Networks (Pink)
  '#d4621a', // Algorithms (Orange)
  '#4060d4', // DBMS (Blue)
  '#3d9e20', // Software Engg. (Green)
  '#c4820a', // Operating Systems (Amber)
  '#8020c4', // Machine Learning (Purple)
];

export default function SubjectsPage() {
  const qc = useQueryClient();
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);

  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ['subjects', 'admin-list'],
    queryFn: () => subjectsApi.list(),
  });

  const handleNameChange = (val: string) => {
    setName(val);
    // Auto-generate slug
    const autoSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '') // remove special chars
      .replace(/\s+/g, '-'); // replace spaces with -
    setSlug(autoSlug);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error('Please enter a name.'); return; }
    if (!slug.trim()) { toast.error('Please enter a slug.'); return; }

    setSubmitting(true);
    try {
      await subjectsApi.create({
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() || undefined,
        color,
      });
      toast.success('Subject created successfully.');
      qc.invalidateQueries({ queryKey: ['subjects'] });
      setShowAddModal(false);
      setName('');
      setSlug('');
      setDescription('');
      setColor(PRESET_COLORS[0]);
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to create subject.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, notesCount: number, subjectName: string) => {
    if (notesCount > 0) {
      toast((t) => (
        <span className="flex flex-col gap-2">
          <span className="font-semibold text-red-600 flex items-center gap-1.5 text-xs">
            <AlertTriangle size={14} /> Cannot Delete Subject
          </span>
          <span className="text-[11px] text-secondary">
            &ldquo;{subjectName}&rdquo; is currently referenced by {notesCount} note(s). Reassign or delete those notes first.
          </span>
          <button onClick={() => toast.dismiss(t.id)} className="btn-outline py-1 px-2.5 text-[10px] self-end mt-1">
            Dismiss
          </button>
        </span>
      ), { duration: 5000 });
      return;
    }

    if (!confirm(`Are you sure you want to delete the subject "${subjectName}"?`)) {
      return;
    }

    try {
      await subjectsApi.delete(id);
      toast.success('Subject deleted successfully.');
      qc.invalidateQueries({ queryKey: ['subjects'] });
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to delete subject.');
    }
  };

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold text-primary flex items-center gap-2">
            <Database size={22} className="text-mint-600" />
            Subject Management
          </h1>
          <p className="text-muted text-sm mt-0.5">Configure subjects and course catalog indices</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary py-2 px-4 flex items-center gap-1.5 text-[12px]">
          <Plus size={15} /> Add Subject
        </button>
      </motion.div>

      {/* Table */}
      {isLoading ? <SkeletonTable rows={6} /> : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="bg-surface-2 border-b border-soft">
                  {['Subject Name', 'Slug', 'Description', 'Notes Count', 'Tags Count', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-muted font-semibold text-[10px] uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subjects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-muted">
                      No subjects configured. Click &ldquo;Add Subject&rdquo; above to create one.
                    </td>
                  </tr>
                ) : (
                  subjects.map((s: any) => (
                    <tr key={s.id} className="border-b border-soft last:border-0 hover:bg-surface-2 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                            style={{ backgroundColor: s.color }}
                          />
                          <span className="font-semibold text-primary">{s.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-secondary font-mono">{s.slug}</td>
                      <td className="px-4 py-3 text-muted max-w-[220px] truncate" title={s.description ?? ''}>
                        {s.description ?? '—'}
                      </td>
                      <td className="px-4 py-3 font-semibold text-secondary">
                        <span className="flex items-center gap-1.5">
                          <FileText size={12} className="text-muted" />
                          {s._count?.notes ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-secondary">
                        <span className="flex items-center gap-1.5">
                          <Tag size={12} className="text-muted" />
                          {s._count?.topicTags ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleDelete(s.id, s._count?.notes ?? 0, s.name)}
                          className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                          title="Delete Subject"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card max-w-md w-full shadow-soft-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[15px] font-bold text-primary">Add New Subject</h3>
                <button onClick={() => setShowAddModal(false)} className="p-1.5 rounded-lg text-muted hover:bg-surface-2">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-secondary mb-1">Subject Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="form-input"
                    placeholder="e.g. Artificial Intelligence"
                    maxLength={100}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-secondary mb-1">Slug *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                    className="form-input font-mono"
                    placeholder="e.g. artificial-intelligence"
                    maxLength={100}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-secondary mb-1">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="form-input resize-none"
                    rows={3}
                    placeholder="Brief curriculum synopsis or course scope..."
                    maxLength={500}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-secondary mb-1.5">Subject Color theme</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`w-6 h-6 rounded-full border transition-all ${
                          color === c ? 'scale-110 border-black shadow-sm' : 'border-black/10 hover:scale-105'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2 mt-2 bg-surface-2 p-2 rounded-xl border border-soft">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-soft p-0 bg-transparent"
                    />
                    <span className="text-xs text-secondary font-mono uppercase">{color}</span>
                  </div>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-outline flex-1 py-2">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary flex-1 py-2 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                    Create Subject
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
