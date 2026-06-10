'use client';
// src/app/(auth)/login/page.tsx

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Eye, EyeOff, NotebookPen, LogIn } from 'lucide-react';
import { authApi } from '@/lib/apiClient';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.login(form.email, form.password);
      login(res.token, res.user);
      toast.success(`Welcome back, ${res.user.name.split(' ')[0]}!`);
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.message ?? 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'student' | 'teacher' | 'admin') => {
    const creds = {
      student: { email: 'samriddhi@student.edu', password: 'Student@123' },
      teacher: { email: 'anjali@techno.edu',     password: 'Teacher@123' },
      admin:   { email: 'admin@notessphere.io',  password: 'Admin@123'   },
    };
    setForm(creds[role]);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, var(--mint-200), transparent)' }} />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, var(--lavender-200), transparent)' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-mint mb-4 shadow-soft">
            <NotebookPen size={26} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-primary">Welcome back</h1>
          <p className="text-muted text-sm mt-1">Sign in to NotesSphere</p>
        </div>

        {/* Card */}
        <div className="card p-7 shadow-soft-lg">
          {/* Demo buttons */}
          <div className="mb-5">
            <p className="text-[11px] font-semibold text-muted uppercase tracking-wider mb-2">Demo Accounts</p>
            <div className="flex gap-2">
              {(['student', 'teacher', 'admin'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => fillDemo(role)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all duration-200 role-${role}`}
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1.5">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="form-input"
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-secondary mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="form-input pr-10"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-secondary transition-colors"
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-1.5 text-secondary cursor-pointer">
                <input type="checkbox" className="rounded" />
                Remember me
              </label>
              <Link href="/forgot-password" className="text-mint-600 font-semibold hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <LogIn size={15} />
              )}
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-[12px] text-muted mt-5">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-mint-600 font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </div>

        <p className="text-center text-[11px] text-muted mt-6">
          Protected by RBAC · JWT · bcrypt · HTTPS
        </p>
      </motion.div>
    </div>
  );
}
