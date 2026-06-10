'use client';
// src/app/(auth)/register/page.tsx

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Eye, EyeOff, NotebookPen, UserPlus, GraduationCap, BookOpen } from 'lucide-react';
import { authApi } from '@/lib/apiClient';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: 'STUDENT' as 'STUDENT' | 'TEACHER',
    institution: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        institution: form.institution || undefined,
      });
      login(res.token, res.user);
      toast.success(`Welcome to NotesSphere, ${res.user.name.split(' ')[0]}! 🎓`);
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.message ?? 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, var(--aqua-200), transparent)' }} />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, var(--lavender-200), transparent)' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative"
      >
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-mint mb-4 shadow-soft">
            <NotebookPen size={26} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-primary">Join NotesSphere</h1>
          <p className="text-muted text-sm mt-1">Create your academic account</p>
        </div>

        <div className="card p-7 shadow-soft-lg">
          {/* Role Selector */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-secondary mb-2">I am a…</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'STUDENT', label: 'Student', icon: <GraduationCap size={18} />, desc: 'Upload & discover notes' },
                { value: 'TEACHER', label: 'Teacher', icon: <BookOpen size={18} />, desc: 'Publish & review notes' },
              ].map(({ value, label, icon, desc }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, role: value as any })}
                  className={`p-3 rounded-xl border-2 text-left transition-all duration-200 ${
                    form.role === value
                      ? 'border-mint-600 bg-mint-50'
                      : 'border-soft bg-surface hover:border-medium'
                  }`}
                >
                  <div className={`mb-1 ${form.role === value ? 'text-mint-600' : 'text-muted'}`}>{icon}</div>
                  <div className="text-[13px] font-semibold text-primary">{label}</div>
                  <div className="text-[10px] text-muted">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1.5">Full Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="form-input" placeholder="Samriddhi Roy" required />
            </div>

            <div>
              <label className="block text-xs font-semibold text-secondary mb-1.5">Email Address</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="form-input" placeholder="you@university.edu" required />
            </div>

            <div>
              <label className="block text-xs font-semibold text-secondary mb-1.5">Institution (optional)</label>
              <input type="text" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })}
                className="form-input" placeholder="Techno India University" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-secondary mb-1.5">Password</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="form-input pr-10" placeholder="Min 8 chars, 1 uppercase, 1 number" required />
                <button type="button" onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-secondary">
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-secondary mb-1.5">Confirm Password</label>
              <input type="password" value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                className="form-input" placeholder="••••••••" required />
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 mt-1 disabled:opacity-60">
              {loading
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <UserPlus size={15} />}
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-[12px] text-muted mt-4">
            Already have an account?{' '}
            <Link href="/login" className="text-mint-600 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
