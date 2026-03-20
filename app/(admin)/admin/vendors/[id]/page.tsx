'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface VendorDetail {
  id: string;
  businessName: string;
  slug: string;
  category: string[];
  cities: string[];
  description: string | null;
  trustTier: 'new' | 'verified' | 'curated';
  verificationStatus: 'pending' | 'under_review' | 'approved' | 'rejected';
  isFeatured: boolean;
  featuredRank: number | null;
  contactPhone: string | null;
  contactEmail: string | null;
  whatsappNumber: string | null;
  galleryImages: string[];
  coverImage: string | null;
  minPrice: number;
  maxPrice: number | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    fullName: string | null;
    email: string | null;
    phone: string | null;
    role: string;
  };
}

const STATUS_BADGE: Record<string, { bg: string; text: string; dot: string }> = {
  pending:      { bg: 'bg-yellow-100', text: 'text-yellow-800', dot: 'bg-yellow-500' },
  under_review: { bg: 'bg-blue-100',   text: 'text-blue-800',   dot: 'bg-blue-500' },
  approved:     { bg: 'bg-green-100',  text: 'text-green-800',  dot: 'bg-green-500' },
  rejected:     { bg: 'bg-red-100',    text: 'text-red-800',    dot: 'bg-red-500' },
};

const TRUST_BADGE: Record<string, { bg: string; text: string }> = {
  new:      { bg: 'bg-slate-100', text: 'text-slate-700' },
  verified: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  curated:  { bg: 'bg-purple-100', text: 'text-purple-700' },
};

export default function VendorDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [vendor, setVendor] = useState<VendorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Modals
  const [approveModal, setApproveModal] = useState(false);
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetch(`/api/admin/vendors/${params.id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(r.status === 404 ? 'Vendor not found' : 'Failed to load vendor');
        return r.json();
      })
      .then(setVendor)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  function showToast(type: 'success' | 'error', msg: string) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  }

  async function handleApprove() {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/vendors/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verificationStatus: 'approved' }),
      });
      if (!res.ok) throw new Error('Failed to approve vendor');
      const updated = await res.json();
      setVendor((v) => v ? { ...v, verificationStatus: updated.verificationStatus, trustTier: updated.trustTier } : v);
      setApproveModal(false);
      showToast('success', 'Vendor approved successfully');
    } catch (e) {
      showToast('error', e instanceof Error ? e.message : 'Error approving vendor');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject() {
    if (!rejectReason.trim()) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/vendors/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verificationStatus: 'rejected', rejectionReason: rejectReason }),
      });
      if (!res.ok) throw new Error('Failed to reject vendor');
      setVendor((v) => v ? { ...v, verificationStatus: 'rejected' } : v);
      setRejectModal(false);
      setRejectReason('');
      showToast('success', 'Vendor rejected');
    } catch (e) {
      showToast('error', e instanceof Error ? e.message : 'Error rejecting vendor');
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
          <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-slate-600 font-semibold">{error ?? 'Vendor not found'}</p>
        <button onClick={() => router.back()} className="text-sm text-indigo-600 hover:underline">← Go back</button>
      </div>
    );
  }

  const statusStyle = STATUS_BADGE[vendor.verificationStatus] ?? STATUS_BADGE.pending;
  const tierStyle = TRUST_BADGE[vendor.trustTier] ?? TRUST_BADGE.new;
  const rejectionReason = (vendor.metadata?.rejectionReason as string) ?? null;

  return (
    <div className="space-y-6 max-w-5xl">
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

      {/* Breadcrumb + Actions */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <nav className="flex items-center gap-1.5 text-sm text-slate-400">
          <Link href="/admin/vendors" className="hover:text-indigo-600 transition-colors">Vendors</Link>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          <span className="text-slate-700 font-medium">{vendor.businessName}</span>
        </nav>

        <div className="flex items-center gap-2">
          {vendor.verificationStatus !== 'approved' && (
            <button
              onClick={() => setApproveModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-green-600 hover:bg-green-700 text-white rounded-xl transition shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Approve
            </button>
          )}
          {vendor.verificationStatus !== 'rejected' && (
            <button
              onClick={() => setRejectModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-white border border-red-200 hover:bg-red-50 text-red-600 rounded-xl transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              Reject
            </button>
          )}
        </div>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-start gap-5 flex-wrap">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-2xl font-bold">{vendor.businessName[0].toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900">{vendor.businessName}</h1>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle.bg} ${statusStyle.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                {vendor.verificationStatus.replace(/_/g, ' ')}
              </span>
              <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${tierStyle.bg} ${tierStyle.text}`}>
                {vendor.trustTier}
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1">/{vendor.slug}</p>
            {vendor.description && (
              <p className="text-slate-600 text-sm mt-2 leading-relaxed">{vendor.description}</p>
            )}
          </div>
        </div>

        {/* Rejection reason banner */}
        {vendor.verificationStatus === 'rejected' && rejectionReason && (
          <div className="mt-4 p-3.5 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
            <span className="font-semibold">Rejection reason: </span>{rejectionReason}
          </div>
        )}
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Business Details */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Business Details</h2>
          <InfoRow label="Category" value={vendor.category.join(', ') || '—'} />
          <InfoRow label="Cities" value={vendor.cities.join(', ') || '—'} />
          <InfoRow label="Min Price" value={vendor.minPrice ? `₹${vendor.minPrice.toLocaleString('en-IN')}` : '—'} />
          <InfoRow label="Max Price" value={vendor.maxPrice ? `₹${vendor.maxPrice.toLocaleString('en-IN')}` : '—'} />
          <InfoRow label="Featured" value={vendor.isFeatured ? `Yes (Rank #${vendor.featuredRank ?? '—'})` : 'No'} />
          <InfoRow label="Joined" value={new Date(vendor.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} />
        </div>

        {/* Owner / Contact */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Owner & Contact</h2>
          <InfoRow label="Owner" value={vendor.user.fullName ?? '—'} />
          <InfoRow label="Email" value={vendor.user.email ?? vendor.contactEmail ?? '—'} />
          <InfoRow label="Phone" value={vendor.user.phone ?? vendor.contactPhone ?? '—'} />
          <InfoRow label="WhatsApp" value={vendor.whatsappNumber ?? '—'} />
          <InfoRow label="Role" value={vendor.user.role} />
        </div>
      </div>

      {/* Approve Confirmation Modal */}
      {approveModal && (
        <Modal>
          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h3 className="text-lg font-bold text-slate-900 text-center">Approve Vendor?</h3>
          <p className="text-sm text-slate-500 text-center mt-1">
            <span className="font-semibold text-slate-700">{vendor.businessName}</span> will be approved and their trust tier will be upgraded to <span className="font-semibold text-indigo-600">Verified</span>.
          </p>
          <div className="flex gap-3 mt-6">
            <button onClick={() => setApproveModal(false)} className="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-700">Cancel</button>
            <button
              onClick={handleApprove}
              disabled={actionLoading}
              className="flex-1 px-4 py-2.5 text-sm font-semibold bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 transition"
            >
              {actionLoading ? <Spinner /> : 'Confirm Approve'}
            </button>
          </div>
        </Modal>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <Modal>
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h3 className="text-lg font-bold text-slate-900 text-center">Reject Vendor?</h3>
          <p className="text-sm text-slate-500 text-center mt-1">Rejecting <span className="font-semibold text-slate-700">{vendor.businessName}</span></p>
          <div className="mt-4">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Reason <span className="text-red-500">*</span></label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
              placeholder="Provide a clear reason so the vendor knows what to improve..."
              className="w-full border border-slate-200 rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none transition"
            />
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => { setRejectModal(false); setRejectReason(''); }} className="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-700">Cancel</button>
            <button
              onClick={handleReject}
              disabled={actionLoading || !rejectReason.trim()}
              className="flex-1 px-4 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 transition"
            >
              {actionLoading ? <Spinner /> : 'Confirm Reject'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start gap-4">
      <span className="text-sm text-slate-400 flex-shrink-0">{label}</span>
      <span className="text-sm font-medium text-slate-800 text-right">{value}</span>
    </div>
  );
}

function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
        {children}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <span className="flex items-center justify-center gap-2">
      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
      Loading...
    </span>
  );
}
