'use client';
// src/components/layout/AppShell.tsx
// Main authenticated layout: sidebar + topbar + content + right panel

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, Upload, Bookmark, HelpCircle,
  CheckSquare, BarChart3, Users, Settings, Bell, LogOut,
  NotebookPen, Search, Menu, X, ChevronRight, Shield, Database,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import type { Role } from '@/types';
import { useQuery } from '@tanstack/react-query';
import { reviewApi } from '@/lib/apiClient';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  href: string;
  roles: Role[];
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  { icon: <LayoutDashboard size={18} />, label: 'Dashboard',      href: '/dashboard',         roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  { icon: <FileText size={18} />,        label: 'Browse Notes',   href: '/browse',             roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  { icon: <Upload size={18} />,          label: 'Upload Note',    href: '/upload',             roles: ['STUDENT', 'TEACHER'] },
  { icon: <Bookmark size={18} />,        label: 'Bookmarks',      href: '/bookmarks',          roles: ['STUDENT'] },
  { icon: <HelpCircle size={18} />,      label: 'Requests',       href: '/requests',           roles: ['STUDENT', 'TEACHER'] },
  { icon: <CheckSquare size={18} />,     label: 'Review Queue',   href: '/review',             roles: ['TEACHER', 'ADMIN'], badge: 3 },
  { icon: <Users size={18} />,           label: 'User Management',href: '/admin/users',        roles: ['ADMIN'] },
  { icon: <BarChart3 size={18} />,       label: 'Analytics',      href: '/admin/analytics',   roles: ['ADMIN'] },
  { icon: <Shield size={18} />,          label: 'Moderation',     href: '/admin/moderation',  roles: ['ADMIN'] },
  { icon: <Database size={18} />,        label: 'Subjects',       href: '/admin/subjects',     roles: ['ADMIN'] },
  { icon: <Bell size={18} />,            label: 'Notifications',  href: '/notifications',     roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
  { icon: <Settings size={18} />,        label: 'Settings',       href: '/settings',          roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
];

interface AppShellProps {
  children: React.ReactNode;
  rightPanel?: React.ReactNode;
}

export function AppShell({ children, rightPanel }: AppShellProps) {
  const { user, logout } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');

  const role = user?.role as Role | undefined;
  const { data: queueData } = useQuery({
    queryKey: ['review', 'queue', 'count'],
    queryFn: () => reviewApi.queue({ pageSize: '1' }),
    enabled: role === 'TEACHER' || role === 'ADMIN',
  });
  const pendingCount = queueData?.total ?? 0;

  const visibleNav = NAV_ITEMS.filter((item) => role && item.roles.includes(role));
  const initials = user?.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() ?? '??';

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    router.push('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) router.push(`/browse?q=${encodeURIComponent(search.trim())}`);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-soft shrink-0">
        <div className="w-8 h-8 rounded-xl gradient-mint flex items-center justify-center shrink-0">
          <NotebookPen size={16} className="text-white" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-[15px] font-bold text-primary"
          >
            Notes<span className="text-mint-600">Sphere</span>
          </motion.span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto overflow-x-hidden space-y-0.5">
        {!collapsed && (
          <p className="text-[10px] font-semibold text-muted uppercase tracking-widest px-2 py-1.5">
            Menu
          </p>
        )}
        {visibleNav.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const badgeValue = item.label === 'Review Queue' ? pendingCount : item.badge;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`relative nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
            >
              <span className={isActive ? 'text-mint-600' : 'text-secondary'}>{item.icon}</span>
              {!collapsed && <span className="text-sm">{item.label}</span>}
              {badgeValue > 0 && !collapsed && (
                <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {badgeValue}
                </span>
              )}
              {badgeValue > 0 && collapsed && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User card */}
      <div className="p-3 border-t border-soft shrink-0">
        {collapsed ? (
          <button
            onClick={handleLogout}
            className="w-full flex justify-center p-2 rounded-xl text-secondary hover:bg-red-50 hover:text-red-500 transition-colors"
            title="Log out"
          >
            <LogOut size={18} />
          </button>
        ) : (
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer transition-colors hover:bg-surface-2">
            <div className="w-8 h-8 rounded-full gradient-mint flex items-center justify-center text-white text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-primary truncate">{user?.name}</p>
              <p className="text-[10px] text-muted capitalize">{user?.role?.toLowerCase()}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-muted hover:text-red-500 transition-colors shrink-0"
              title="Log out"
            >
              <LogOut size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)]">
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 230 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col bg-surface border-r border-soft overflow-hidden shrink-0 relative z-10"
      >
        {SidebarContent}
      </motion.aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -230 }}
              animate={{ x: 0 }}
              exit={{ x: -230 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 bottom-0 w-[230px] bg-surface border-r border-soft z-50 lg:hidden flex flex-col"
            >
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-surface border-b border-soft flex items-center gap-3 px-4 lg:px-6 shrink-0">
          <button
            onClick={() => {
              if (window.innerWidth < 1024) setMobileOpen(true);
              else setCollapsed((c) => !c);
            }}
            className="text-secondary hover:text-primary p-1.5 rounded-lg hover:bg-surface-2 transition-colors"
          >
            <Menu size={20} />
          </button>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <div className="flex items-center gap-2 bg-surface-2 border border-soft rounded-2xl px-3 py-2 hover:border-medium transition-colors">
              <Search size={15} className="text-muted shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes, subjects, topics…"
                className="bg-transparent text-sm text-primary outline-none w-full placeholder:text-muted"
              />
            </div>
          </form>

          {/* Role badge */}
          <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold role-${role?.toLowerCase()}`}>
            {role === 'ADMIN' && <Shield size={11} />}
            {role?.charAt(0) + (role?.slice(1).toLowerCase() ?? '')}
          </div>

          {/* Notifications */}
          <Link href="/notifications" className="relative text-secondary hover:text-primary p-1.5 rounded-lg hover:bg-surface-2 transition-colors">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-surface" />
          </Link>

          {/* Avatar */}
          <Link href="/settings" className="w-8 h-8 rounded-full gradient-mint flex items-center justify-center text-white text-xs font-bold shrink-0">
            {initials}
          </Link>
        </header>

        {/* Content area */}
        <div className="flex-1 flex overflow-hidden">
          <main className="flex-1 overflow-y-auto px-4 lg:px-6 py-5">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              {children}
            </motion.div>
          </main>

          {/* Right panel */}
          {rightPanel && (
            <aside className="hidden xl:flex w-72 shrink-0 flex-col gap-4 overflow-y-auto px-4 py-5 border-l border-soft">
              {rightPanel}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
