'use client';
// src/app/(app)/admin/users/page.tsx

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, Download, UserCheck, UserX, UserCog, Trash2, Filter } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SkeletonTable } from '@/components/shared/SkeletonLoader';
import { adminApi } from '@/lib/apiClient';
import toast from 'react-hot-toast';

export default function UserManagementPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const params: Record<string, string> = {
    pageSize: '15',
    page: String(page),
    ...(search ? { q: search } : {}),
    ...(roleFilter ? { role: roleFilter } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  };

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => adminApi.users(params),
    placeholderData: (prev) => prev,
  });

  const users = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const handleAction = async (userId: string, action: 'suspend' | 'activate' | 'delete', extra?: any) => {
    try {
      if (action === 'delete') {
        await adminApi.deleteUser(userId);
        toast.success('User account deactivated.');
      } else {
        await adminApi.updateUser(userId, { action, ...(extra ?? {}) });
        toast.success(action === 'suspend' ? 'User suspended.' : 'User reactivated.');
      }
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
    } catch (err: any) {
      toast.error(err.message ?? 'Action failed.');
    }
  };

  const handleExport = () => {
    const headers = ['Name', 'Email', 'Role', 'Status', 'Uploads', 'Joined'];
    const rows = users.map((u: any) => [
      u.name, u.email, u.role, u.isSuspended ? 'Suspended' : 'Active', u.uploadCount ?? 0,
      new Date(u.createdAt).toLocaleDateString(),
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `users-${Date.now()}.csv`;
    a.click();
    toast.success('Users CSV exported!');
  };

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold text-primary">User Management</h1>
          <p className="text-muted text-sm mt-0.5">{total} registered users on the platform</p>
        </div>
        <button onClick={handleExport} className="btn-outline py-2 px-4 flex items-center gap-2 text-[12px]">
          <Download size={14} /> Export CSV
        </button>
      </motion.div>

      {/* Filters */}
      <div className="card p-4 mb-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 bg-surface-2 border border-soft rounded-xl px-3 py-2 flex-1 min-w-[200px] max-w-xs">
          <Search size={14} className="text-muted shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email…"
            className="bg-transparent text-sm text-primary outline-none w-full placeholder:text-muted"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-muted" />
          <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            className="form-input py-2 text-[12px] max-w-[140px]">
            <option value="">All Roles</option>
            <option value="STUDENT">Student</option>
            <option value="TEACHER">Teacher</option>
            <option value="ADMIN">Admin</option>
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="form-input py-2 text-[12px] max-w-[140px]">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? <SkeletonTable rows={8} /> : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="bg-surface-2">
                  {['User', 'Role', 'Status', 'Institution', 'Uploads', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-muted font-semibold text-[10px] uppercase tracking-wide border-b border-soft whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-soft last:border-0 hover:bg-surface-2 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full gradient-mint flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                          {u.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-semibold text-primary">{u.name}</p>
                          <p className="text-[10px] text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`role-${u.role.toLowerCase()}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={u.isSuspended ? 'badge-rejected' : 'badge-approved'}>
                        {u.isSuspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted max-w-[150px] truncate">{u.institution ?? '—'}</td>
                    <td className="px-4 py-3 text-secondary font-medium">{u.uploadCount ?? 0}</td>
                    <td className="px-4 py-3 text-muted whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {u.isSuspended ? (
                          <button onClick={() => handleAction(u.id, 'activate')}
                            title="Activate" className="p-1.5 rounded-lg bg-mint-50 text-mint-600 hover:bg-mint-100 transition-colors">
                            <UserCheck size={13} />
                          </button>
                        ) : (
                          <button onClick={() => handleAction(u.id, 'suspend', { reason: 'Policy violation.' })}
                            title="Suspend" className="p-1.5 rounded-lg bg-yellow-50 text-yellow-600 hover:bg-yellow-100 transition-colors">
                            <UserX size={13} />
                          </button>
                        )}
                        <button onClick={() => toast.success(`Role editor opened for ${u.name}`)}
                          title="Change role" className="p-1.5 rounded-lg bg-lavender-50 text-lavender-600 hover:bg-lavender-100 transition-colors">
                          <UserCog size={13} />
                        </button>
                        <button onClick={() => handleAction(u.id, 'delete')}
                          title="Delete user" className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="btn-outline py-1.5 px-3 text-sm disabled:opacity-40">← Prev</button>
          <span className="text-[12px] text-muted">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="btn-outline py-1.5 px-3 text-sm disabled:opacity-40">Next →</button>
        </div>
      )}
    </AppShell>
  );
}
