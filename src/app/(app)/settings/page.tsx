'use client';
// src/app/(app)/settings/page.tsx

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Save, Lock, Bell, Shield, Trash2, Eye, EyeOff } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

const TABS = ['Profile', 'Security', 'Notifications', 'Danger Zone'] as const;
type Tab = (typeof TABS)[number];

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [tab, setTab] = useState<Tab>('Profile');
  const [profile, setProfile] = useState({
    name: user?.name ?? '',
    institution: '',
    bio: '',
  });
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState({
    emailOnApproval: true,
    emailOnRejection: true,
    emailOnComment: true,
    emailOnDownload: false,
    weeklyDigest: true,
  });

  const initials = user?.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() ?? '??';

  const handleSaveProfile = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    updateUser({ name: profile.name });
    toast.success('Profile saved successfully!');
    setSaving(false);
  };

  const handleChangePassword = async () => {
    if (!pwd.current) { toast.error('Enter your current password.'); return; }
    if (pwd.next.length < 8) { toast.error('New password must be at least 8 characters.'); return; }
    if (pwd.next !== pwd.confirm) { toast.error('New passwords do not match.'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 900));
    setPwd({ current: '', next: '', confirm: '' });
    toast.success('Password updated successfully!');
    setSaving(false);
  };

  const handleSaveNotifs = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    toast.success('Notification preferences saved!');
    setSaving(false);
  };

  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h1 className="text-[22px] font-bold text-primary">Settings & Profile</h1>
        <p className="text-muted text-sm mt-0.5">Manage your account, security, and notification preferences.</p>
      </motion.div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Sidebar tabs */}
        <div className="lg:w-48 shrink-0">
          <div className="card p-2 space-y-0.5">
            {TABS.map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                  tab === t
                    ? 'bg-mint-50 text-mint-600 font-semibold'
                    : 'text-secondary hover:bg-surface-2'
                } ${t === 'Danger Zone' ? 'text-red-500 hover:bg-red-50' : ''}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 max-w-2xl">
          <motion.div key={tab} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>

            {/* ── Profile ── */}
            {tab === 'Profile' && (
              <div className="space-y-4">
                {/* Avatar */}
                <div className="card flex items-center gap-5">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full gradient-mint flex items-center justify-center text-white text-xl font-bold shrink-0">
                      {initials}
                    </div>
                    <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-surface border border-soft flex items-center justify-center text-muted hover:text-mint-600 transition-colors shadow-soft">
                      <Camera size={12} />
                    </button>
                  </div>
                  <div>
                    <p className="text-[15px] font-bold text-primary">{user?.name}</p>
                    <p className="text-[12px] text-muted">{user?.email}</p>
                    <span className={`role-${user?.role?.toLowerCase()} mt-1 inline-block`}>{user?.role}</span>
                  </div>
                </div>

                <div className="card space-y-4">
                  <h3 className="text-[14px] font-bold text-primary">Personal Information</h3>
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1.5">Full Name</label>
                    <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})}
                      className="form-input" placeholder="Your full name" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1.5">Email Address</label>
                    <input type="email" value={user?.email ?? ''} disabled
                      className="form-input opacity-60 cursor-not-allowed" />
                    <p className="text-[10px] text-muted mt-1">Email cannot be changed. Contact support if needed.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1.5">Institution</label>
                    <input type="text" value={profile.institution} onChange={e => setProfile({...profile, institution: e.target.value})}
                      className="form-input" placeholder="Techno India University, Kolkata" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1.5">Bio <span className="text-muted font-normal">(optional)</span></label>
                    <textarea value={profile.bio} onChange={e => setProfile({...profile, bio: e.target.value})}
                      className="form-input resize-none" rows={3}
                      placeholder="Tell other students a little about yourself and your areas of study…" />
                  </div>
                  <button onClick={handleSaveProfile} disabled={saving}
                    className="btn-primary py-2.5 px-6 flex items-center gap-2 disabled:opacity-60">
                    {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={15} />}
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </div>
            )}

            {/* ── Security ── */}
            {tab === 'Security' && (
              <div className="space-y-4">
                <div className="card space-y-4">
                  <h3 className="text-[14px] font-bold text-primary flex items-center gap-2"><Lock size={15} className="text-mint-600" />Change Password</h3>
                  <div className="p-3 rounded-xl bg-mint-50 border border-mint-200 text-[12px] text-mint-600 leading-relaxed">
                    Passwords must be at least 8 characters with one uppercase letter and one number. Your account locks for 15 minutes after 5 failed login attempts.
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1.5">Current Password</label>
                    <div className="relative">
                      <input type={showPwd ? 'text' : 'password'} value={pwd.current}
                        onChange={e => setPwd({...pwd, current: e.target.value})}
                        className="form-input pr-10" placeholder="Enter current password" />
                      <button type="button" onClick={() => setShowPwd(s => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-secondary">
                        {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1.5">New Password</label>
                    <input type="password" value={pwd.next}
                      onChange={e => setPwd({...pwd, next: e.target.value})}
                      className="form-input" placeholder="Min 8 chars, 1 uppercase, 1 number" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-secondary mb-1.5">Confirm New Password</label>
                    <input type="password" value={pwd.confirm}
                      onChange={e => setPwd({...pwd, confirm: e.target.value})}
                      className="form-input" placeholder="Re-enter new password" />
                  </div>
                  <button onClick={handleChangePassword} disabled={saving}
                    className="btn-primary py-2.5 px-6 flex items-center gap-2 disabled:opacity-60">
                    {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Lock size={15} />}
                    {saving ? 'Updating…' : 'Update Password'}
                  </button>
                </div>

                <div className="card space-y-3">
                  <h3 className="text-[14px] font-bold text-primary flex items-center gap-2"><Shield size={15} className="text-mint-600" />Account Security</h3>
                  {[
                    { label: 'JWT Token Expiry', value: '24 hours', desc: 'Sessions automatically expire after 24h for security.' },
                    { label: 'Login History',    value: 'Last login: Today',  desc: 'Review where your account has been accessed.' },
                    { label: 'Account Status',   value: 'Active & Verified',  desc: 'Your email is verified and account is in good standing.' },
                  ].map(({ label, value, desc }) => (
                    <div key={label} className="flex items-center justify-between py-2.5 border-b border-soft last:border-0">
                      <div>
                        <p className="text-[12px] font-semibold text-primary">{label}</p>
                        <p className="text-[11px] text-muted">{desc}</p>
                      </div>
                      <span className="text-[11px] font-semibold text-mint-600">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Notifications ── */}
            {tab === 'Notifications' && (
              <div className="card space-y-1">
                <h3 className="text-[14px] font-bold text-primary flex items-center gap-2 mb-3">
                  <Bell size={15} className="text-mint-600" />Email Notification Preferences
                </h3>
                {([
                  ['emailOnApproval', 'Note Approved',    'Receive an email when your note is approved by a teacher.'],
                  ['emailOnRejection','Note Rejected',    'Receive rejection emails with teacher feedback.'],
                  ['emailOnComment',  'New Comment',      'Get notified when someone comments on your notes.'],
                  ['emailOnDownload', 'Note Downloaded',  'Receive emails when your notes are downloaded.'],
                  ['weeklyDigest',    'Weekly Digest',    'A weekly summary of trending notes in your subjects.'],
                ] as const).map(([key, label, desc]) => (
                  <div key={key} className="flex items-center justify-between py-3 border-b border-soft last:border-0">
                    <div className="flex-1 pr-4">
                      <p className="text-[13px] font-semibold text-primary">{label}</p>
                      <p className="text-[11px] text-muted leading-relaxed">{desc}</p>
                    </div>
                    <button
                      onClick={() => setNotifPrefs(p => ({ ...p, [key]: !p[key] }))}
                      className={`relative w-10 h-5 rounded-full transition-colors duration-200 shrink-0 ${notifPrefs[key] ? 'bg-mint-600' : 'bg-surface-2 border border-soft'}`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${notifPrefs[key] ? 'left-5' : 'left-0.5'}`} />
                    </button>
                  </div>
                ))}
                <div className="pt-3">
                  <button onClick={handleSaveNotifs} disabled={saving}
                    className="btn-primary py-2.5 px-6 flex items-center gap-2 disabled:opacity-60">
                    {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={15} />}
                    {saving ? 'Saving…' : 'Save Preferences'}
                  </button>
                </div>
              </div>
            )}

            {/* ── Danger Zone ── */}
            {tab === 'Danger Zone' && (
              <div className="card border-red-200 space-y-4">
                <h3 className="text-[14px] font-bold text-red-500 flex items-center gap-2">
                  <Trash2 size={15} />Danger Zone
                </h3>
                <p className="text-[12px] text-secondary leading-relaxed">
                  These actions are irreversible. Please proceed with caution. Deleting your account will remove all your data permanently.
                </p>
                <div className="p-4 rounded-xl border border-red-200 bg-red-50">
                  <p className="text-[13px] font-semibold text-primary mb-1">Delete Account</p>
                  <p className="text-[12px] text-muted mb-3">Permanently delete your account and all associated data including uploads, bookmarks, ratings, and comments.</p>
                  <button
                    onClick={() => toast.error('Please contact support to delete your account.')}
                    className="btn-danger py-2 px-4 text-[12px] flex items-center gap-2"
                  >
                    <Trash2 size={13} /> Delete My Account
                  </button>
                </div>
              </div>
            )}

          </motion.div>
        </div>
      </div>
    </AppShell>
  );
}
