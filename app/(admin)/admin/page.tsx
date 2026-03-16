'use client';

import { useEffect, useState } from 'react';

interface AnalyticsData {
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  gmv: number;
  totalVendors: number;
  pendingVendors: number;
  approvedVendors: number;
  totalUsers: number;
  conversionFunnel: Record<string, number>;
  recentBookings: Array<{
    id: string;
    eventType: string;
    eventDate: string;
    city: string;
    status: string;
    totalAmount: number;
    createdAt: string;
    userName: string | null;
  }>;
  monthlyGmv: Array<{ month: string; gmv: number }>;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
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

const FUNNEL_LABELS: Record<string, string> = {
  draft: 'Draft',
  vendor_selection: 'Vendor Selection',
  pending_payment: 'Pending Payment',
  token_paid: 'Token Paid',
  confirmed: 'Confirmed',
  completed: 'Completed',
};

const FUNNEL_COLORS: Record<string, string> = {
  draft:            'from-slate-400 to-slate-500',
  vendor_selection: 'from-blue-400 to-blue-500',
  pending_payment:  'from-yellow-400 to-yellow-500',
  token_paid:       'from-orange-400 to-orange-500',
  confirmed:        'from-green-400 to-green-500',
  completed:        'from-emerald-400 to-emerald-600',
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

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-pulse">
      <div className="h-3 bg-slate-200 rounded w-24 mb-4" />
      <div className="h-9 bg-slate-200 rounded w-20 mb-2" />
      <div className="h-3 bg-slate-200 rounded w-32" />
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  accent: string;
  iconBg: string;
}

function StatCard({ label, value, sub, icon, accent, iconBg }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${accent} rounded-t-2xl`} />
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-3xl font-black text-slate-900 mt-1 truncate">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ml-3 ${iconBg}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((r) => {
        if (!r.ok) throw new Error('Failed to fetch analytics');
        return r.json();
      })
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  const maxFunnelValue = data ? Math.max(...Object.values(data.conversionFunnel), 1) : 1;
  const maxMonthlyGmv = data ? Math.max(...data.monthlyGmv.map((m) => m.gmv), 1) : 1;

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center bg-white rounded-2xl border border-red-100 shadow-sm p-8">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-red-600 font-semibold">Failed to load analytics</p>
          <p className="text-slate-400 text-sm mt-1">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-slate-500 text-sm mt-1">
          Platform overview — {new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              label="Total Bookings"
              value={data!.totalBookings}
              accent="from-blue-500 to-blue-600"
              iconBg="bg-blue-50"
              icon={
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              }
            />
            <StatCard
              label="GMV"
              value={formatCurrency(data!.gmv)}
              sub="Completed payments"
              accent="from-emerald-500 to-green-600"
              iconBg="bg-emerald-50"
              icon={
                <span className="text-emerald-600 text-lg font-black">₹</span>
              }
            />
            <StatCard
              label="Vendors"
              value={data!.totalVendors}
              sub={`${data!.approvedVendors} approved`}
              accent="from-violet-500 to-purple-600"
              iconBg="bg-violet-50"
              icon={
                <svg className="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              }
            />
            <StatCard
              label="Pending Approvals"
              value={data!.pendingVendors}
              accent={data!.pendingVendors > 0 ? 'from-amber-500 to-orange-500' : 'from-teal-500 to-emerald-600'}
              iconBg={data!.pendingVendors > 0 ? 'bg-amber-50' : 'bg-teal-50'}
              icon={
                <svg className={`w-5 h-5 ${data!.pendingVendors > 0 ? 'text-amber-600' : 'text-teal-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
            <StatCard
              label="Total Users"
              value={data!.totalUsers}
              accent="from-sky-500 to-cyan-600"
              iconBg="bg-sky-50"
              icon={
                <svg className="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              }
            />
            <StatCard
              label="Completed"
              value={data!.completedBookings}
              sub="Bookings"
              accent="from-teal-500 to-emerald-600"
              iconBg="bg-teal-50"
              icon={
                <svg className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Conversion Funnel */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-slate-900">Booking Conversion Funnel</h3>
              <p className="text-xs text-slate-400 mt-0.5">Bookings by lifecycle stage</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </div>
          </div>
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex justify-between mb-1.5">
                    <div className="h-3 bg-slate-200 rounded w-28" />
                    <div className="h-3 bg-slate-200 rounded w-6" />
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-200 rounded-full" style={{ width: `${(6 - i) * 15}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(FUNNEL_LABELS).map(([key, label]) => {
                const val = data!.conversionFunnel[key] ?? 0;
                const pct = Math.round((val / maxFunnelValue) * 100);
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm text-slate-600 font-medium">{label}</span>
                      <span className="text-sm font-bold text-slate-900">{val}</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${FUNNEL_COLORS[key]} transition-all duration-700`}
                        style={{ width: `${Math.max(pct, 2)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Monthly GMV */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-slate-900">Monthly GMV</h3>
              <p className="text-xs text-slate-400 mt-0.5">Last 12 months of revenue</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
          {loading ? (
            <div className="flex items-end gap-2 h-48">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex-1 animate-pulse bg-slate-200 rounded-t-lg" style={{ height: `${(i + 1) * 12}%` }} />
              ))}
            </div>
          ) : data!.monthlyGmv.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-400 gap-2">
              <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-sm">No data yet</p>
            </div>
          ) : (
            <div className="flex items-end gap-1.5 h-48 pt-4">
              {data!.monthlyGmv.map((m, i) => {
                const pct = Math.round((m.gmv / maxMonthlyGmv) * 100);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group relative">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs rounded-lg px-2.5 py-1.5 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg">
                      <p className="font-semibold">{m.month}</p>
                      <p>{formatCurrency(m.gmv)}</p>
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
                    </div>
                    <div
                      className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t-lg hover:from-indigo-700 hover:to-indigo-500 transition-colors cursor-default"
                      style={{ height: `${Math.max(pct * 1.8, 6)}px` }}
                    />
                    <span className="text-slate-400 truncate w-full text-center" style={{ fontSize: '9px' }}>
                      {m.month.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900">Recent Bookings</h3>
            <p className="text-xs text-slate-400 mt-0.5">Latest activity on the platform</p>
          </div>
          <a href="/admin/bookings" className="text-sm text-indigo-600 font-medium hover:text-indigo-700 transition flex items-center gap-1">
            View all
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>
        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse flex items-center gap-4">
                <div className="w-9 h-9 rounded-full bg-slate-200 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 bg-slate-200 rounded w-32" />
                  <div className="h-3 bg-slate-200 rounded w-48" />
                </div>
                <div className="h-6 bg-slate-200 rounded-full w-20" />
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Event</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">City</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {data!.recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      <svg className="w-10 h-10 text-slate-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      No bookings yet
                    </td>
                  </tr>
                ) : (
                  data!.recentBookings.map((booking) => {
                    const name = booking.userName ?? 'Unknown';
                    const status = STATUS_COLORS[booking.status] ?? STATUS_COLORS.draft;
                    return (
                      <tr key={booking.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarColor(name)} flex items-center justify-center flex-shrink-0`}>
                              <span className="text-white text-xs font-bold">{name[0].toUpperCase()}</span>
                            </div>
                            <span className="font-medium text-slate-800">{name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600 capitalize">{booking.eventType.replace(/_/g, ' ')}</td>
                        <td className="px-6 py-4 text-slate-600">{booking.city}</td>
                        <td className="px-6 py-4 text-slate-500 text-xs">{booking.eventDate}</td>
                        <td className="px-6 py-4 font-semibold text-slate-900">{formatCurrency(booking.totalAmount)}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                            {booking.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
