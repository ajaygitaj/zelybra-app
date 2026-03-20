'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminVendors, useAdminVendorAction } from '@/zelybra-admin/modules/vendor-management/vendors.hooks';

interface Vendor {
  id: string;
  businessName: string;
  slug: string;
  category: string[];
  cities: string[];
  trustTier: 'new' | 'verified' | 'curated';
  verificationStatus: 'pending' | 'under_review' | 'approved' | 'rejected';
  isFeatured: boolean;
  featuredRank: number | null;
  minPrice: number;
  maxPrice: number | null;
  coverImage: string | null;
  createdAt: string;
  user: {
    fullName: string | null;
    email: string | null;
    phone: string | null;
  };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'under_review', label: 'Under Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
];

const STATUS_BADGE: Record<string, { bg: string; text: string; dot: string }> = {
  pending:      { bg: 'bg-yellow-100', text: 'text-yellow-800', dot: 'bg-yellow-500' },
  under_review: { bg: 'bg-blue-100',   text: 'text-blue-800',   dot: 'bg-blue-500' },
  approved:     { bg: 'bg-green-100',  text: 'text-green-800',  dot: 'bg-green-500' },
  rejected:     { bg: 'bg-red-100',    text: 'text-red-800',    dot: 'bg-red-500' },
};

const TRUST_TIER_BADGE: Record<string, { bg: string; text: string }> = {
  new:      { bg: 'bg-slate-100', text: 'text-slate-700' },
  verified: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  curated:  { bg: 'bg-purple-100', text: 'text-purple-700' },
};

const VENDOR_AVATAR_COLORS = [
  'from-indigo-500 to-blue-600',
  'from-violet-500 to-purple-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-pink-500 to-rose-600',
];

function getVendorColor(name: string) {
  const idx = (name.charCodeAt(0) || 0) % VENDOR_AVATAR_COLORS.length;
  return VENDOR_AVATAR_COLORS[idx];
}

export default function VendorsPage() {
  const router = useRouter();
  const [activeStatus, setActiveStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [approveModal, setApproveModal] = useState<{ vendorId: string; vendorName: string } | null>(null);
  const [rejectModal, setRejectModal] = useState<{ open: boolean; vendorId: string; vendorName: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data: listData, isLoading: loading, isError } = useAdminVendors({ status: activeStatus, search, page });
  const vendors: Vendor[] = listData?.vendors ?? [];
  const pagination: Pagination | null = listData?.pagination ?? null;
  const error = isError ? 'Failed to fetch vendors' : null;
  const vendorAction = useAdminVendorAction();
  const actionLoading = vendorAction.isPending;

  function showToast(type: 'success' | 'error', msg: string) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  }

  const handleApprove = (id: string) => {
    vendorAction.mutate(
      { id, verificationStatus: 'approved' },
      {
        onSuccess: () => { setApproveModal(null); showToast('success', 'Vendor approved successfully'); },
        onError: () => showToast('error', 'Error approving vendor'),
      },
    );
  };

  const handleRejectSubmit = () => {
    if (!rejectModal) return;
    vendorAction.mutate(
      { id: rejectModal.vendorId, verificationStatus: 'rejected', rejectionReason: rejectReason },
      {
        onSuccess: () => { setRejectModal(null); setRejectReason(''); showToast('success', 'Vendor rejected'); },
        onError: () => showToast('error', 'Error rejecting vendor'),
      },
    );
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium border ${
          toast.type === 'success'
            ? 'bg-green-50 border-green-200 text-green-800'
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {toast.type === 'success'
            ? <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            : <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          }
          {toast.msg}
        </div>
      )}

      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-900">Vendor Management</h2>
            {pagination && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                {pagination.total} vendors
              </span>
            )}
          </div>
          <p className="text-slate-500 text-sm mt-1">Review, approve, and manage vendor applications</p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
        {/* Status tabs */}
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setActiveStatus(tab.key); setPage(1); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeStatus === tab.key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by business name, owner name, email..."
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
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-red-600 font-semibold">{error}</p>
          </div>
        ) : loading ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Vendor', 'Category', 'City', 'Trust Tier', 'Status', 'Joined', 'Actions'].map((h) => (
                    <th key={h} className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 animate-pulse" />
                        <div className="space-y-1.5">
                          <div className="h-3.5 w-28 bg-slate-100 rounded animate-pulse" />
                          <div className="h-2.5 w-20 bg-slate-100 rounded animate-pulse" />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4"><div className="h-3 w-20 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-3 w-16 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-16 bg-slate-100 rounded-full animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-20 bg-slate-100 rounded-full animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-3 w-14 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1.5">
                        <div className="w-8 h-8 bg-slate-100 rounded-lg animate-pulse" />
                        <div className="w-8 h-8 bg-slate-100 rounded-lg animate-pulse" />
                        <div className="w-8 h-8 bg-slate-100 rounded-lg animate-pulse" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : vendors.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="w-12 h-12 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <p className="text-slate-400 font-medium">No vendors found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Vendor</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">City</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Trust Tier</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((vendor) => {
                  const statusStyle = STATUS_BADGE[vendor.verificationStatus] ?? STATUS_BADGE.pending;
                  const tierStyle = TRUST_TIER_BADGE[vendor.trustTier] ?? TRUST_TIER_BADGE.new;
                  return (
                    <tr key={vendor.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${getVendorColor(vendor.businessName)} flex items-center justify-center flex-shrink-0`}>
                            <span className="text-white text-sm font-bold">{vendor.businessName[0].toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">{vendor.businessName}</p>
                            <p className="text-xs text-slate-400">{vendor.user.fullName ?? vendor.user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <span>{vendor.category.slice(0, 2).join(', ')}</span>
                        {vendor.category.length > 2 && (
                          <span className="text-slate-400 text-xs"> +{vendor.category.length - 2}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <span>{vendor.cities.slice(0, 2).join(', ')}</span>
                        {vendor.cities.length > 2 && (
                          <span className="text-slate-400 text-xs"> +{vendor.cities.length - 2}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${tierStyle.bg} ${tierStyle.text}`}>
                          {vendor.trustTier}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle.bg} ${statusStyle.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                          {vendor.verificationStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs">
                        {new Date(vendor.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => router.push(`/admin/vendors/${vendor.id}`)}
                            title="View details"
                            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 flex items-center justify-center transition-colors group"
                          >
                            <svg className="w-4 h-4 text-slate-500 group-hover:text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          {vendor.verificationStatus !== 'approved' && (
                            <button
                              onClick={() => setApproveModal({ vendorId: vendor.id, vendorName: vendor.businessName })}
                              disabled={actionLoading}
                              title="Approve vendor"
                              className="w-8 h-8 rounded-lg bg-green-100 hover:bg-green-200 flex items-center justify-center transition-colors disabled:opacity-50"
                            >
                              <svg className="w-4 h-4 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                          )}
                          {vendor.verificationStatus !== 'rejected' && (
                            <button
                              onClick={() => setRejectModal({ open: true, vendorId: vendor.id, vendorName: vendor.businessName })}
                              disabled={actionLoading}
                              title="Reject vendor"
                              className="w-8 h-8 rounded-lg bg-red-100 hover:bg-red-200 flex items-center justify-center transition-colors disabled:opacity-50"
                            >
                              <svg className="w-4 h-4 text-red-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                          )}
                        </div>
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
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-white transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page === pagination.totalPages}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-white transition"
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

      {/* Approve Confirmation Modal */}
      {approveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setApproveModal(null)} />
          <div className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-5">
            <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center mx-auto">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900">Approve Vendor?</h3>
              <p className="text-sm text-slate-500 mt-1">
                <span className="font-semibold text-slate-700">{approveModal.vendorName}</span> will be approved and upgraded to <span className="font-semibold text-indigo-600">Verified</span>.
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setApproveModal(null)} className="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-700">Cancel</button>
              <button
                onClick={() => handleApprove(approveModal.vendorId)}
                disabled={actionLoading}
                className="flex-1 px-4 py-2.5 text-sm font-semibold bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 transition"
              >
                {actionLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Approving...
                  </span>
                ) : 'Confirm Approve'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal?.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => { setRejectModal(null); setRejectReason(''); }} />
          <div className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-5">
            {/* Header */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Reject Vendor</h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  Rejecting <span className="font-semibold text-slate-700">{rejectModal.vendorName}</span>
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Reason for rejection <span className="text-red-500">*</span></label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
                placeholder="Provide a clear reason so the vendor can understand what needs to be improved..."
                className="w-full border border-slate-200 rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent resize-none transition"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setRejectModal(null); setRejectReason(''); }}
                className="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectSubmit}
                disabled={actionLoading || !rejectReason.trim()}
                className="flex-1 px-4 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 transition shadow-sm"
              >
                {actionLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Rejecting...
                  </span>
                ) : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
