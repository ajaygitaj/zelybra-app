'use client';

import { useState } from 'react';
import { useAdminBookings, useAdminBookingDetail, useUpdateAdminBooking } from '@/zelybra-admin/modules/bookings/bookings.hooks';

interface BookingUser {
  id: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
}

interface Booking {
  id: string;
  eventType: string;
  eventDate: string;
  city: string;
  guestCount: number;
  status: string;
  totalAmount: number;
  tokenAmount: number;
  specialRequests: string | null;
  createdAt: string;
  updatedAt: string;
  packageId: string | null;
  user: BookingUser;
}

interface BookingDetail extends Booking {
  metadata: Record<string, unknown>;
  tokenPercentage: number;
  vendors: Array<{
    id: string;
    serviceCategory: string;
    price: number;
    status: string;
    vendorNotes: string | null;
    vendor: {
      id: string | null;
      businessName: string | null;
      slug: string | null;
      trustTier: string | null;
      coverImage: string | null;
    };
  }>;
  payments: Array<{
    id: string;
    amount: number;
    type: string;
    status: string;
    createdAt: string;
  }>;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'draft', label: 'Draft' },
  { key: 'vendor_selection', label: 'Vendor Selection' },
  { key: 'pending_payment', label: 'Pending Payment' },
  { key: 'token_paid', label: 'Token Paid' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'disputed', label: 'Disputed' },
];

const BOOKING_STATUSES = [
  'draft', 'vendor_selection', 'pending_payment', 'token_paid',
  'confirmed', 'event_day', 'completed', 'cancelled', 'disputed',
];

const STATUS_BADGE: Record<string, { bg: string; text: string; dot: string }> = {
  draft:            { bg: 'bg-slate-100',   text: 'text-slate-700',   dot: 'bg-slate-400' },
  vendor_selection: { bg: 'bg-blue-100',    text: 'text-blue-700',    dot: 'bg-blue-500' },
  pending_payment:  { bg: 'bg-yellow-100',  text: 'text-yellow-700',  dot: 'bg-yellow-500' },
  token_paid:       { bg: 'bg-orange-100',  text: 'text-orange-700',  dot: 'bg-orange-500' },
  confirmed:        { bg: 'bg-green-100',   text: 'text-green-700',   dot: 'bg-green-500' },
  event_day:        { bg: 'bg-purple-100',  text: 'text-purple-700',  dot: 'bg-purple-500' },
  completed:        { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  cancelled:        { bg: 'bg-red-100',     text: 'text-red-700',     dot: 'bg-red-500' },
  disputed:         { bg: 'bg-red-200',     text: 'text-red-800',     dot: 'bg-red-600' },
};

const AVATAR_COLORS = [
  'from-blue-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-violet-500 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-pink-500 to-rose-600',
  'from-sky-500 to-cyan-600',
];

function getAvatarColor(name: string) {
  const idx = (name.charCodeAt(0) || 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

export default function BookingsPage() {
  const [activeStatus, setActiveStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const { data: listData, isLoading: loading, isError, error: listError } = useAdminBookings({ status: activeStatus, search, page });
  const bookings: Booking[] = listData?.bookings ?? [];
  const pagination: Pagination | null = listData?.pagination ?? null;
  const error = isError ? (listError instanceof Error ? listError.message : 'Failed to fetch bookings') : null;

  const { data: detailBooking, isLoading: detailLoading } = useAdminBookingDetail(selectedId);
  const updateBooking = useUpdateAdminBooking();

  function showToast(type: 'success' | 'error', msg: string) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  }

  const openDetail = (id: string) => {
    setSelectedId(id);
    setPanelOpen(true);
    if (detailBooking?.id !== id) {
      setNewStatus('');
    } else {
      setNewStatus(detailBooking?.status ?? '');
    }
    setAdminNote('');
  };

  // Sync newStatus when detail data loads
  if (detailBooking && newStatus === '' && detailBooking.status) {
    setNewStatus(detailBooking.status);
  }

  const closePanel = () => {
    setPanelOpen(false);
    setTimeout(() => setSelectedId(null), 300);
  };

  const handleUpdate = () => {
    if (!detailBooking) return;
    const body: Record<string, string> = {};
    if (newStatus !== detailBooking.status) body.status = newStatus;
    if (adminNote.trim()) body.adminNotes = adminNote.trim();
    if (Object.keys(body).length === 0) return;
    updateBooking.mutate(
      { id: detailBooking.id, ...body },
      {
        onSuccess: () => { showToast('success', 'Booking updated'); setAdminNote(''); },
        onError: () => showToast('error', 'Failed to update booking'),
      },
    );
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium border ${
          toast.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {toast.type === 'success'
            ? <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            : <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>}
          {toast.msg}
        </div>
      )}

      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-slate-900">Bookings</h2>
          {pagination && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
              {pagination.total} total
            </span>
          )}
        </div>
        <p className="text-slate-500 text-sm mt-1">Monitor and manage all event bookings</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setActiveStatus(tab.key); setPage(1); }}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeStatus === tab.key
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
            placeholder="Search by customer name, email, or city..."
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
                  {['ID', 'Customer', 'Event', 'Date', 'City', 'Guests', 'Amount', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-50">
                    <td className="px-6 py-4"><div className="h-6 w-16 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse flex-shrink-0" /><div className="h-4 w-24 bg-slate-100 rounded animate-pulse" /></div></td>
                    <td className="px-6 py-4"><div className="h-3 w-20 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-3 w-16 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-3 w-14 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-7 bg-slate-100 rounded-full animate-pulse mx-auto" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-16 bg-slate-100 rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-20 bg-slate-100 rounded-full animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-8 w-14 bg-slate-100 rounded-xl animate-pulse" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="w-12 h-12 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-slate-400 font-medium">No bookings found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Event</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">City</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Guests</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  const name = booking.user.fullName ?? 'Unknown';
                  const status = STATUS_BADGE[booking.status] ?? STATUS_BADGE.draft;
                  return (
                    <tr
                      key={booking.id}
                      className="hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 cursor-pointer"
                      onClick={() => openDetail(booking.id)}
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
                          {booking.id.slice(0, 8)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarColor(name)} flex items-center justify-center flex-shrink-0`}>
                            <span className="text-white text-xs font-bold">{name[0].toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">{name}</p>
                            <p className="text-xs text-slate-400">{booking.user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 capitalize">{booking.eventType.replace(/_/g, ' ')}</td>
                      <td className="px-6 py-4 text-slate-500 text-xs font-medium">{booking.eventDate}</td>
                      <td className="px-6 py-4 text-slate-600">{booking.city}</td>
                      <td className="px-6 py-4 text-slate-600 text-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                          {booking.guestCount}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">{formatCurrency(booking.totalAmount)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                          {booking.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openDetail(booking.id)}
                          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-xs font-semibold hover:bg-indigo-700 transition shadow-sm"
                        >
                          View
                        </button>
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

      {/* Slide-in Detail Panel */}
      {panelOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div className="flex-1 bg-slate-900/40 backdrop-blur-sm" onClick={closePanel} />
          {/* Panel */}
          <div className={`w-full max-w-xl bg-white shadow-2xl flex flex-col transition-transform duration-300 ${panelOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            {/* Panel header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Booking Detail</h3>
                {detailBooking && (
                  <p className="text-xs font-mono text-slate-400 mt-0.5">{detailBooking.id}</p>
                )}
              </div>
              <button onClick={closePanel} className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center transition">
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Panel content */}
            <div className="flex-1 overflow-y-auto">
              {detailLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="inline-block w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3" />
                    <p className="text-slate-400 text-sm">Loading...</p>
                  </div>
                </div>
              ) : detailBooking ? (
                <div className="p-6 space-y-6">
                  {/* Status badge */}
                  <div className="flex items-center gap-3">
                    {(() => {
                      const s = STATUS_BADGE[detailBooking.status] ?? STATUS_BADGE.draft;
                      return (
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${s.bg} ${s.text}`}>
                          <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                          {detailBooking.status.replace(/_/g, ' ')}
                        </span>
                      );
                    })()}
                  </div>

                  {/* Info grid */}
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Customer', value: detailBooking.user.fullName ?? 'Unknown', sub: detailBooking.user.phone ?? detailBooking.user.email },
                      { label: 'Event Type', value: detailBooking.eventType.replace(/_/g, ' '), capitalize: true },
                      { label: 'Event Date', value: detailBooking.eventDate },
                      { label: 'City', value: detailBooking.city },
                      { label: 'Guest Count', value: String(detailBooking.guestCount) },
                      { label: 'Total Amount', value: formatCurrency(detailBooking.totalAmount) },
                      { label: 'Token Amount', value: `${formatCurrency(detailBooking.tokenAmount)} (${detailBooking.tokenPercentage}%)` },
                    ].map(({ label, value, sub, capitalize }) => (
                      <div key={label} className="bg-slate-50 rounded-xl p-3.5">
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">{label}</p>
                        <p className={`text-sm font-semibold text-slate-800 ${capitalize ? 'capitalize' : ''}`}>{value}</p>
                        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
                      </div>
                    ))}
                  </div>

                  {/* Special Requests */}
                  {detailBooking.specialRequests && (
                    <div>
                      <p className="text-sm font-semibold text-slate-700 mb-2">Special Requests</p>
                      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm text-slate-700">
                        {detailBooking.specialRequests}
                      </div>
                    </div>
                  )}

                  {/* Vendor Breakdown */}
                  {detailBooking.vendors.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-slate-700 mb-3">Vendor Breakdown</p>
                      <div className="space-y-2">
                        {detailBooking.vendors.map((v) => {
                          const vs = STATUS_BADGE[v.status] ?? STATUS_BADGE.draft;
                          return (
                            <div key={v.id} className="flex items-center justify-between bg-slate-50 rounded-xl p-3.5">
                              <div>
                                <p className="text-sm font-semibold text-slate-800">{v.vendor.businessName ?? 'Unknown'}</p>
                                <p className="text-xs text-slate-400 capitalize mt-0.5">{v.serviceCategory.replace(/_/g, ' ')}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-bold text-slate-900">{formatCurrency(v.price)}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${vs.bg} ${vs.text}`}>{v.status}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Payments */}
                  {detailBooking.payments.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-slate-700 mb-3">Payments</p>
                      <div className="space-y-2">
                        {detailBooking.payments.map((p) => (
                          <div key={p.id} className="flex items-center justify-between bg-slate-50 rounded-xl p-3.5">
                            <div>
                              <p className="text-sm font-semibold text-slate-800 capitalize">{p.type}</p>
                              <p className="text-xs text-slate-400 mt-0.5">{new Date(p.createdAt).toLocaleDateString('en-IN')}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-slate-900">{formatCurrency(p.amount)}</p>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {p.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Admin Actions */}
                  <div className="border-t border-slate-100 pt-6 space-y-4">
                    <p className="text-sm font-bold text-slate-900">Admin Actions</p>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Update Status</label>
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white"
                        >
                          {BOOKING_STATUSES.map((s) => (
                            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Admin Note</label>
                        <input
                          type="text"
                          value={adminNote}
                          onChange={(e) => setAdminNote(e.target.value)}
                          placeholder="Internal note (not visible to customer)..."
                          className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                        />
                      </div>
                    </div>
                    <div className="flex gap-3 pt-1">
                      <button
                        onClick={closePanel}
                        className="flex items-center gap-2 border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition"
                      >
                        Close
                      </button>
                      <button
                        onClick={handleUpdate}
                        disabled={updateBooking.isPending}
                        className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm disabled:opacity-50"
                      >
                        {updateBooking.isPending ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Saving...
                          </>
                        ) : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
