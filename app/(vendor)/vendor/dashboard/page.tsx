'use client';

import Link from 'next/link';
import { CalendarDays, IndianRupee, List, TrendingUp, Plus } from 'lucide-react';
import { useVendorStats } from '@/zelybra-vendor/modules/dashboard/dashboard.hooks';
import { useVendorBookings } from '@/zelybra-vendor/modules/bookings/bookings.hooks';

const STATUS_STYLES: Record<string, string> = {
  confirmed: 'bg-green-50 text-green-700 border border-green-100',
  accepted: 'bg-green-50 text-green-700 border border-green-100',
  pending: 'bg-amber-50 text-amber-700 border border-amber-100',
  rejected: 'bg-red-50 text-red-700 border border-red-100',
};

const STATUS_LABELS: Record<string, string> = {
  confirmed: 'Token Paid',
  accepted: 'Accepted',
  pending: 'Pending',
  rejected: 'Rejected',
};

function initials(name: string | null) {
  if (!name) return '?';
  return name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
}

export default function VendorDashboard() {
  const { data: stats, isLoading: loadingStats } = useVendorStats();
  const { data: allBookings, isLoading: loadingBookings } = useVendorBookings();
  const bookings = allBookings ? allBookings.slice(0, 5) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendor Dashboard</h1>
          <p className="text-gray-500 mt-0.5 text-sm">Welcome back! Here is an overview of your business.</p>
        </div>
        <Link
          href="/vendor/listings/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl font-semibold text-sm transition-all shadow-md shadow-purple-500/20"
        >
          <Plus className="w-4 h-4" />
          New Listing
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Earnings */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Earnings</span>
            <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
              <IndianRupee className="w-4 h-4 text-green-600" />
            </div>
          </div>
          {loadingStats ? (
            <div className="space-y-2">
              <div className="h-8 w-24 bg-gray-100 rounded animate-pulse" />
              <div className="h-3 w-16 bg-gray-100 rounded animate-pulse" />
            </div>
          ) : (
            <>
              <p className="text-2xl font-bold text-gray-900">
                ₹{(stats?.totalEarnings ?? 0).toLocaleString('en-IN')}
              </p>
              <div className="flex items-center gap-1.5 mt-2">
                <div className="flex items-center gap-1 text-xs font-semibold text-green-600">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Confirmed
                </div>
              </div>
            </>
          )}
        </div>

        {/* Active Bookings */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Bookings</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
              <CalendarDays className="w-4 h-4 text-purple-600" />
            </div>
          </div>
          {loadingStats ? (
            <div className="h-8 w-12 bg-gray-100 rounded animate-pulse mt-1" />
          ) : (
            <>
              <p className="text-2xl font-bold text-gray-900">{stats?.activeBookings ?? 0}</p>
              {(stats?.pendingRequests ?? 0) > 0 && (
                <p className="text-xs text-amber-600 font-semibold mt-2">
                  {stats!.pendingRequests} pending review
                </p>
              )}
              <Link href="/vendor/bookings" className="text-xs font-semibold text-purple-600 hover:text-purple-700 mt-2 inline-block">
                View all bookings →
              </Link>
            </>
          )}
        </div>

        {/* Active Listings */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Listings</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <List className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          {loadingStats ? (
            <div className="h-8 w-12 bg-gray-100 rounded animate-pulse mt-1" />
          ) : (
            <>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalListings ?? 0}</p>
              <Link href="/vendor/listings" className="text-xs font-semibold text-blue-600 hover:text-blue-700 mt-2 inline-block">
                Manage listings →
              </Link>
            </>
          )}
        </div>

        {/* Quick Links */}
        <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl shadow-sm p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/70 mb-3">Quick Actions</p>
          <div className="space-y-2">
            <Link href="/vendor/calendar" className="flex items-center gap-2 text-sm font-medium text-white/90 hover:text-white transition-colors">→ Update Calendar</Link>
            <Link href="/vendor/messages" className="flex items-center gap-2 text-sm font-medium text-white/90 hover:text-white transition-colors">→ View Messages</Link>
            <Link href="/vendor/financials" className="flex items-center gap-2 text-sm font-medium text-white/90 hover:text-white transition-colors">→ Financials</Link>
            <Link href="/vendor/analytics" className="flex items-center gap-2 text-sm font-medium text-white/90 hover:text-white transition-colors">→ Analytics</Link>
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="font-semibold text-gray-900">Recent Booking Requests</h2>
            <p className="text-xs text-gray-500 mt-0.5">Latest activity from clients</p>
          </div>
          <Link href="/vendor/bookings" className="text-xs font-semibold text-purple-600 hover:text-purple-700">View All →</Link>
        </div>

        {loadingBookings ? (
          <div className="divide-y divide-gray-50">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-100 animate-pulse flex-shrink-0" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-40 bg-gray-100 rounded animate-pulse" />
                    <div className="h-2.5 w-24 bg-gray-100 rounded animate-pulse" />
                  </div>
                </div>
                <div className="h-6 w-20 bg-gray-100 rounded-full animate-pulse" />
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <CalendarDays className="w-10 h-10 text-gray-200 mb-3" />
            <p className="text-sm font-medium text-gray-500">No bookings yet</p>
            <p className="text-xs text-gray-400 mt-1">Booking requests from clients will appear here</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {bookings.map((booking: Record<string, unknown>) => (
              <div key={booking.id as string} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 text-sm font-bold flex-shrink-0">
                    {initials(booking.clientName as string | null)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {(booking.clientName as string) ?? 'Client'} — {booking.eventType as string}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {booking.date as string}{booking.guests ? ` · ${booking.guests} Guests` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[booking.status as string] ?? 'bg-gray-50 text-gray-600'}`}>
                    {STATUS_LABELS[booking.status as string] ?? booking.status as string}
                  </span>
                  <Link href="/vendor/bookings" className="text-xs font-semibold text-purple-600 hover:text-purple-700">Review →</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
