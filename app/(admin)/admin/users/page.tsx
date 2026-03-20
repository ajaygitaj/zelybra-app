'use client';

import { useState, useRef, useEffect } from 'react';
import { useAdminUsers, useUpdateUserRole } from '@/zelybra-admin/modules/users/users.hooks';

interface AdminUser {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  role: 'user' | 'vendor' | 'admin';
  avatarUrl: string | null;
  createdAt: string;
  bookingCount: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ROLE_TABS = [
  { key: '', label: 'All' },
  { key: 'user', label: 'Users' },
  { key: 'vendor', label: 'Vendors' },
  { key: 'admin', label: 'Admins' },
];

const ROLE_BADGE: Record<string, { bg: string; text: string }> = {
  user:   { bg: 'bg-slate-100', text: 'text-slate-700' },
  vendor: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  admin:  { bg: 'bg-red-100', text: 'text-red-700' },
};

const ROLE_OPTIONS = ['user', 'vendor', 'admin'];

const AVATAR_GRADIENTS = [
  'from-blue-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-violet-500 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-pink-500 to-rose-600',
  'from-sky-500 to-cyan-600',
  'from-red-500 to-rose-500',
  'from-lime-500 to-green-600',
];

function getAvatarGradient(name: string) {
  const idx = (name.charCodeAt(0) || 0) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[idx];
}

function RoleDropdown({ user, onRoleChange }: { user: AdminUser; onRoleChange: (user: AdminUser, role: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const badge = ROLE_BADGE[user.role] ?? ROLE_BADGE.user;

  return (
    <div ref={ref} className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer hover:opacity-80 transition ${badge.bg} ${badge.text}`}
      >
        {user.role}
        <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-32 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden">
          {ROLE_OPTIONS.map((role) => (
            <button
              key={role}
              onClick={() => {
                setOpen(false);
                onRoleChange(user, role);
              }}
              className={`w-full text-left px-3.5 py-2 text-sm capitalize transition hover:bg-slate-50 ${
                role === user.role ? 'font-semibold text-indigo-600' : 'text-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                {role}
                {role === user.role && (
                  <svg className="w-3.5 h-3.5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function UsersPage() {
  const [activeRole, setActiveRole] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirmModal, setConfirmModal] = useState<{
    userId: string; userName: string; currentRole: string; newRole: string;
  } | null>(null);

  const { data: listData, isLoading: loading, isError } = useAdminUsers({ role: activeRole, search, page });
  const users: AdminUser[] = listData?.users ?? [];
  const pagination: Pagination | null = listData?.pagination ?? null;
  const error = isError ? 'Failed to fetch users' : null;
  const updateRole = useUpdateUserRole();
  const roleChanging = updateRole.isPending;

  const handleRoleChange = (user: AdminUser, newRole: string) => {
    if (newRole === user.role) return;
    setConfirmModal({ userId: user.id, userName: user.fullName, currentRole: user.role, newRole });
  };

  const confirmRoleChange = () => {
    if (!confirmModal) return;
    updateRole.mutate(
      { userId: confirmModal.userId, role: confirmModal.newRole },
      {
        onSuccess: () => setConfirmModal(null),
        onError: () => setConfirmModal(null),
      },
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
          {pagination && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
              {pagination.total} users
            </span>
          )}
        </div>
        <p className="text-slate-500 text-sm mt-1">View and manage platform users and their roles</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {ROLE_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setActiveRole(tab.key); setPage(1); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeRole === tab.key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {error ? (
          <div className="p-12 text-center">
            <p className="text-red-600 font-semibold">{error}</p>
          </div>
        ) : loading ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['User', 'Phone', 'City', 'Role', 'Joined', 'Bookings', 'Change Role'].map(h => (
                    <th key={h} className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-50">
                    <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-slate-100 animate-pulse flex-shrink-0" /><div className="space-y-1.5"><div className="h-3.5 w-24 bg-slate-100 rounded animate-pulse" /><div className="h-3 w-32 bg-slate-100 rounded animate-pulse" /></div></div></td>
                    <td className="px-6 py-4"><div className="h-3 w-20 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-3 w-16 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-14 bg-slate-100 rounded-full animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-3 w-16 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4 text-center"><div className="w-8 h-8 bg-slate-100 rounded-full animate-pulse mx-auto" /></td>
                    <td className="px-6 py-4"><div className="h-7 w-20 bg-slate-100 rounded-full animate-pulse" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="w-12 h-12 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <p className="text-slate-400 font-medium">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">City</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Bookings</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Change Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const gradient = getAvatarGradient(user.fullName || 'U');
                  return (
                    <tr key={user.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${user.avatarUrl ? '' : `bg-gradient-to-br ${gradient}`}`}>
                            {user.avatarUrl ? (
                              <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full rounded-full object-cover" />
                            ) : (
                              <span className="text-white text-sm font-bold">
                                {(user.fullName || 'U')[0].toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">{user.fullName}</p>
                            <p className="text-xs text-slate-400">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-sm">{user.phone ?? <span className="text-slate-300">—</span>}</td>
                      <td className="px-6 py-4 text-slate-600 text-sm">{user.city ?? <span className="text-slate-300">—</span>}</td>
                      <td className="px-6 py-4">
                        {(() => {
                          const badge = ROLE_BADGE[user.role] ?? ROLE_BADGE.user;
                          return (
                            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${badge.bg} ${badge.text}`}>
                              {user.role}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs">
                        {new Date(user.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${
                          user.bookingCount > 0 ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {user.bookingCount}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <RoleDropdown user={user} onRoleChange={handleRoleChange} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <p className="text-sm text-slate-500">
              Showing{' '}
              <span className="font-semibold text-slate-700">
                {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)}
              </span>{' '}
              of <span className="font-semibold text-slate-700">{pagination.total}</span>
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.page === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-white transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page === pagination.totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-white transition"
              >
                Next
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Role Change Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setConfirmModal(null)} />
          <div className="relative bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-5">
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${confirmModal.newRole === 'admin' ? 'bg-red-100' : 'bg-amber-100'}`}>
                <svg className={`w-5 h-5 ${confirmModal.newRole === 'admin' ? 'text-red-600' : 'text-amber-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Confirm Role Change</h3>
                <p className="text-sm text-slate-500 mt-0.5">This action will take effect immediately.</p>
              </div>
            </div>

            <div className={`rounded-xl p-4 text-sm ${confirmModal.newRole === 'admin' ? 'bg-red-50 border border-red-100' : 'bg-amber-50 border border-amber-100'}`}>
              <p className={confirmModal.newRole === 'admin' ? 'text-red-800' : 'text-amber-800'}>
                Changing <strong>{confirmModal.userName}</strong>&apos;s role from{' '}
                <span className="font-semibold capitalize">{confirmModal.currentRole}</span> to{' '}
                <span className="font-semibold capitalize">{confirmModal.newRole}</span>.
              </p>
              {confirmModal.newRole === 'admin' && (
                <p className="mt-2 font-bold text-red-700">
                  Warning: This grants full admin access to the platform!
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={confirmRoleChange}
                disabled={roleChanging}
                className={`flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition shadow-sm disabled:opacity-50 ${
                  confirmModal.newRole === 'admin'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {roleChanging ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Updating...
                  </span>
                ) : 'Confirm Change'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
