'use client';

import { useEffect, useState, useRef } from 'react';

interface AdminProfile {
  id: string;
  fullName: string;
  email: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
}

type ToastType = 'success' | 'error' | null;

interface Toast {
  type: ToastType;
  message: string;
}

function Toast({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  if (!toast.type) return null;

  const isSuccess = toast.type === 'success';
  return (
    <div
      className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium animate-in slide-in-from-top-2 transition-all
        ${isSuccess
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-red-50 border-red-200 text-red-800'
        }`}
    >
      {isSuccess ? (
        <svg className="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      <span>{toast.message}</span>
      <button onClick={onDismiss} className="ml-1 text-current opacity-60 hover:opacity-100 transition">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

function SectionCard({ title, subtitle, icon, children }: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="font-bold text-slate-900 text-base">{title}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = 'text',
  readOnly = false,
  placeholder = '',
  hint,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  type?: string;
  readOnly?: boolean;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        readOnly={readOnly}
        placeholder={placeholder}
        autoComplete={type === 'password' ? 'new-password' : undefined}
        className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none focus:ring-2
          ${readOnly
            ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed'
            : 'bg-white border-slate-200 text-slate-900 focus:border-indigo-400 focus:ring-indigo-100 hover:border-slate-300'
          }`}
      />
      {hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export default function AdminSettingsPage() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [toast, setToast] = useState<Toast | null>(null);

  // Profile form
  const [displayName, setDisplayName] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    fetch('/api/admin/profile', { credentials: 'include' })
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load profile');
        return r.json();
      })
      .then((data: AdminProfile) => {
        setProfile(data);
        setDisplayName(data.fullName);
        setLoadingProfile(false);
      })
      .catch(() => {
        showToast('error', 'Could not load profile data');
        setLoadingProfile(false);
      });
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || displayName.trim().length < 2) {
      showToast('error', 'Display name must be at least 2 characters');
      return;
    }
    setSavingProfile(true);
    try {
      const r = await fetch('/api/admin/profile', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: displayName.trim() }),
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        throw new Error(err.error ?? 'Failed to update profile');
      }
      const updated: AdminProfile = await r.json();
      setProfile(updated);
      setDisplayName(updated.fullName);
      showToast('success', 'Profile updated successfully');
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('error', 'Please fill in all password fields');
      return;
    }
    if (newPassword.length < 8) {
      showToast('error', 'New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('error', 'New passwords do not match');
      return;
    }
    if (newPassword === currentPassword) {
      showToast('error', 'New password must differ from current password');
      return;
    }
    setSavingPassword(true);
    try {
      const r = await fetch('/api/auth/change-password', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        throw new Error(err.message ?? err.error ?? 'Failed to change password');
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('success', 'Password changed successfully');
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = profile?.fullName
    ? profile.fullName.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  return (
    <>
      {toast && (
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      )}

      <div className="max-w-2xl mx-auto space-y-6">

        {/* ─── Profile identity strip ─────────────────────────── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex items-center gap-5">
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
              <span className="text-white text-xl font-black">{initials}</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            {loadingProfile ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-5 bg-slate-200 rounded w-36" />
                <div className="h-3.5 bg-slate-100 rounded w-48" />
              </div>
            ) : (
              <>
                <p className="font-bold text-slate-900 text-base leading-tight truncate">{profile?.fullName ?? '—'}</p>
                <p className="text-slate-400 text-sm mt-0.5 truncate">{profile?.email ?? '—'}</p>
              </>
            )}
          </div>
          <span className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            Administrator
          </span>
        </div>

        {/* ─── Stacked form cards ─────────────────────────────── */}
        <div className="space-y-6">
            {/* Profile section */}
            <SectionCard
              title="Profile Information"
              subtitle="Update your display name visible in the admin portal"
              icon={
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              }
            >
              {loadingProfile ? (
                <div className="space-y-4 animate-pulse">
                  <div>
                    <div className="h-3 bg-slate-200 rounded w-24 mb-2" />
                    <div className="h-10 bg-slate-100 rounded-xl" />
                  </div>
                  <div>
                    <div className="h-3 bg-slate-200 rounded w-20 mb-2" />
                    <div className="h-10 bg-slate-100 rounded-xl" />
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <InputField
                    label="Display Name"
                    value={displayName}
                    onChange={setDisplayName}
                    placeholder="Your full name"
                    hint="This name appears across the admin portal"
                  />
                  <InputField
                    label="Email Address"
                    value={profile?.email ?? ''}
                    readOnly
                    hint="Email is managed by authentication and cannot be changed here"
                  />
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={savingProfile || !displayName.trim() || displayName.trim() === profile?.fullName}
                      className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2"
                    >
                      {savingProfile ? (
                        <span className="flex items-center gap-2">
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          Saving…
                        </span>
                      ) : (
                        'Save Changes'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </SectionCard>

            {/* Password section */}
            <SectionCard
              title="Change Password"
              subtitle="Use a strong password — at least 8 characters"
              icon={
                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              }
            >
              <form onSubmit={handleChangePassword} className="space-y-4">
                <InputField
                  label="Current Password"
                  type={showPasswords ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  placeholder="Enter your current password"
                />
                <InputField
                  label="New Password"
                  type={showPasswords ? 'text' : 'password'}
                  value={newPassword}
                  onChange={setNewPassword}
                  placeholder="At least 8 characters"
                />
                <InputField
                  label="Confirm New Password"
                  type={showPasswords ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="Repeat new password"
                />

                {/* Show/hide toggle */}
                <label className="flex items-center gap-2 cursor-pointer select-none w-fit">
                  <input
                    type="checkbox"
                    checked={showPasswords}
                    onChange={(e) => setShowPasswords(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
                  />
                  <span className="text-sm text-slate-500">Show passwords</span>
                </label>

                {/* Password strength indicator */}
                {newPassword && (
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1.5">
                    <p className="text-xs font-semibold text-slate-600 mb-2">Password requirements</p>
                    {[
                      { label: 'At least 8 characters', ok: newPassword.length >= 8 },
                      { label: 'Contains a number', ok: /\d/.test(newPassword) },
                      { label: 'Contains a letter', ok: /[a-zA-Z]/.test(newPassword) },
                    ].map(({ label, ok }) => (
                      <div key={label} className="flex items-center gap-2">
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center flex-shrink-0 ${ok ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                          {ok && (
                            <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className={`text-xs ${ok ? 'text-emerald-700' : 'text-slate-400'}`}>{label}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={savingPassword || !currentPassword || !newPassword || !confirmPassword}
                    className="px-5 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
                  >
                    {savingPassword ? (
                      <span className="flex items-center gap-2">
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Changing…
                      </span>
                    ) : (
                      'Change Password'
                    )}
                  </button>
                </div>
              </form>
            </SectionCard>

            {/* Account info card */}
            <SectionCard
              title="Account Information"
              subtitle="Read-only details about your admin account"
              icon={
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
            >
              {loadingProfile ? (
                <div className="space-y-4 animate-pulse">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex justify-between">
                      <div className="h-3.5 bg-slate-200 rounded w-24" />
                      <div className="h-3.5 bg-slate-100 rounded w-32" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {[
                    {
                      label: 'Role',
                      value: (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                          Administrator
                        </span>
                      ),
                    },
                    {
                      label: 'Account Created',
                      value: <span className="text-sm text-slate-700">{profile ? formatDate(profile.createdAt) : '—'}</span>,
                    },
                    {
                      label: 'Last Profile Update',
                      value: <span className="text-sm text-slate-700">{profile ? formatDate(profile.updatedAt) : '—'}</span>,
                    },
                    {
                      label: 'Account ID',
                      value: (
                        <span className="text-xs font-mono text-slate-500 bg-slate-50 px-2 py-0.5 rounded-lg" title={profile?.id}>
                          {profile?.id ?? '—'}
                        </span>
                      ),
                    },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                      <span className="text-sm text-slate-500">{label}</span>
                      {value}
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
        </div>
      </div>
    </>
  );
}
