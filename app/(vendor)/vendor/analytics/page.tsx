'use client';

import { Eye, Star, TrendingUp, Users, CalendarCheck } from 'lucide-react';
import { useVendorStats } from '@/zelybra-vendor/modules/dashboard/dashboard.hooks';

function StatCard({
  label, value, sub, icon: Icon, color,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-2">{sub}</p>}
    </div>
  );
}

function SkeletonStatCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-3 w-24 bg-gray-100 rounded" />
        <div className="w-8 h-8 rounded-lg bg-gray-100" />
      </div>
      <div className="h-8 w-20 bg-gray-100 rounded mb-2" />
      <div className="h-3 w-32 bg-gray-100 rounded" />
    </div>
  );
}

export default function AnalyticsPage() {
  const { data: stats, isLoading } = useVendorStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Monitor your performance and growth metrics.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStatCard key={i} />)
        ) : (
          <>
            <StatCard label="Active Bookings" value={stats?.activeBookings ?? 0} sub="Currently accepted" icon={CalendarCheck} color="bg-purple-50 text-purple-600" />
            <StatCard label="Pending Requests" value={stats?.pendingRequests ?? 0} sub="Awaiting your response" icon={Users} color="bg-amber-50 text-amber-500" />
            <StatCard label="Active Listings" value={stats?.totalListings ?? 0} sub="Currently published" icon={Eye} color="bg-blue-50 text-blue-600" />
            <StatCard label="Confirmed Revenue" value={'₹' + (stats?.totalEarnings ?? 0).toLocaleString('en-IN')} sub="From confirmed bookings" icon={TrendingUp} color="bg-green-50 text-green-600" />
          </>
        )}
      </div>

      {/* Performance Tips */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Tips to Improve Performance</h2>
        <div className="space-y-3">
          {[
            { icon: Star, color: 'bg-amber-50 text-amber-500', title: 'Encourage Reviews', desc: 'After each completed event, ask your clients to leave a review. Higher ratings improve your search ranking.' },
            { icon: Eye, color: 'bg-blue-50 text-blue-600', title: 'Complete Your Profile', desc: 'Vendors with complete profiles (photos, description, pricing) get 3× more inquiries.' },
            { icon: CalendarCheck, color: 'bg-green-50 text-green-600', title: 'Keep Calendar Updated', desc: 'Mark your unavailable dates to avoid conflicts and build trust with clients.' },
            { icon: Users, color: 'bg-purple-50 text-purple-600', title: 'Respond Quickly', desc: 'Vendors who respond to booking requests within 24 hours have a 40% higher acceptance rate.' },
          ].map(tip => (
            <div key={tip.title} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50/60 transition-colors">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${tip.color}`}>
                <tip.icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{tip.title}</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coming Soon */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border border-purple-100 p-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mx-auto mb-3">
          <TrendingUp className="w-6 h-6 text-purple-600" />
        </div>
        <h3 className="font-semibold text-gray-900 mb-1">Detailed Analytics Coming Soon</h3>
        <p className="text-sm text-gray-500 max-w-sm mx-auto">
          Profile view tracking, search ranking insights, booking conversion funnels, and monthly trend charts are on the way.
        </p>
      </div>
    </div>
  );
}
