'use client';

import { IndianRupee, TrendingUp, Clock } from 'lucide-react';
import { useVendorFinancials } from '@/zelybra-vendor/modules/financials/financials.hooks';

type Transaction = {
  bookingId: string;
  clientName: string | null;
  eventType: string;
  eventDate: string;
  amount: string | null;
  status: string;
  tokenReceived: string | null;
};

const STATUS_STYLES: Record<string, string> = {
  confirmed: 'bg-green-50 text-green-700 border border-green-100',
  accepted: 'bg-blue-50 text-blue-700 border border-blue-100',
  pending: 'bg-amber-50 text-amber-700 border border-amber-100',
  rejected: 'bg-red-50 text-red-700 border border-red-100',
};

function fmt(amount: number) {
  return '₹' + amount.toLocaleString('en-IN');
}

export default function FinancialsPage() {
  const { data, isLoading } = useVendorFinancials();

  const confirmed = data?.totalConfirmedEarnings ?? 0;
  const pending = data?.totalPendingEarnings ?? 0;
  const transactions: Transaction[] = data?.recentTransactions ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Financials</h1>
        <p className="text-gray-500 text-sm mt-0.5">Track your earnings and transaction history.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Confirmed Earnings', icon: IndianRupee, iconColor: 'text-green-600', bg: 'bg-green-50', value: confirmed, sub: 'From completed bookings' },
          { label: 'Pending Earnings', icon: Clock, iconColor: 'text-amber-500', bg: 'bg-amber-50', value: pending, sub: 'From accepted bookings' },
          { label: 'Total Pipeline', icon: TrendingUp, iconColor: 'text-purple-600', bg: 'bg-purple-50', value: confirmed + pending, sub: 'Confirmed + pending' },
        ].map(({ label, icon: Icon, iconColor, bg, value, sub }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${iconColor}`} />
              </div>
            </div>
            {isLoading ? (
              <div className="space-y-2">
                <div className="h-7 w-28 bg-gray-100 rounded animate-pulse" />
                <div className="h-3 w-36 bg-gray-100 rounded animate-pulse" />
              </div>
            ) : (
              <>
                <p className="text-2xl font-bold text-gray-900">{fmt(value)}</p>
                <p className="text-xs text-gray-400 mt-2">{sub}</p>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Transaction History</h2>
          <p className="text-xs text-gray-500 mt-0.5">Recent 20 bookings</p>
        </div>

        {isLoading ? (
          <div className="divide-y divide-gray-50">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4">
                <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-16 bg-gray-100 rounded animate-pulse ml-auto" />
                <div className="h-5 w-16 bg-gray-100 rounded-full animate-pulse" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <IndianRupee className="w-10 h-10 text-gray-200 mb-3" />
            <p className="text-sm font-medium text-gray-500">No transactions yet</p>
            <p className="text-xs text-gray-400 mt-1">Your earnings will appear here once you get bookings</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Client</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Event</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.map(tx => (
                  <tr key={tx.bookingId} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{tx.clientName ?? '—'}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{tx.eventType}</td>
                    <td className="px-6 py-4 text-gray-500">{tx.eventDate}</td>
                    <td className="px-6 py-4 font-semibold text-gray-900">
                      {tx.amount ? fmt(Number(tx.amount)) : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[tx.status] ?? 'bg-gray-50 text-gray-600'}`}>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
