'use client';

import { useState } from 'react';
import { Check, X, Calendar, Clock, MapPin, Users, IndianRupee } from 'lucide-react';

// Mock data (matches the dashboard stats)
const initialBookings = [
  {
    id: 'BKG-2026-1042',
    clientName: 'Ananya & Karan',
    eventType: 'Wedding',
    date: 'Nov 24, 2026',
    time: '18:00 - 02:00',
    guests: 500,
    location: 'The Grand Taj, Mumbai',
    status: 'pending', // pending, accepted, rejected, completed
    totalAmount: 145000,
    tokenAmount: 29000,
    requestedAt: '2 hours ago',
    message: 'We loved your recent wedding gallery. We are looking for traditional decor with a modern pastel twist.',
  },
  {
    id: 'BKG-2026-1043',
    clientName: 'TechCorp India',
    eventType: 'Corporate Gala',
    date: 'Dec 12, 2026',
    time: '19:00 - 23:00',
    guests: 200,
    location: 'ITC Maratha, Mumbai',
    status: 'accepted',
    totalAmount: 85000,
    tokenAmount: 17000,
    requestedAt: '1 day ago',
    message: 'Standard corporate setup required with AV support.',
  }
];

export default function BookingInbox() {
  const [bookings, setBookings] = useState(initialBookings);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'accepted'>('all');

  const handleStatusChange = (id: string, newStatus: string) => {
    // In a real app, this would call the API
    setBookings(bookings.map(b => b.id === id ? { ...b, status: newStatus } : b));
  };

  const filteredBookings = bookings.filter(b => 
    activeTab === 'all' ? true : b.status === activeTab
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Booking Inbox</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your incoming requests and active events.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 border-b border-gray-200 dark:border-gray-700">
        {(['all', 'pending', 'accepted'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-purple-600 text-purple-600 dark:border-purple-400 dark:text-purple-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            {/* Show badge for pending */}
            {tab === 'pending' && (
              <span className="ml-2 bg-purple-100 text-purple-600 py-0.5 px-2 rounded-full text-xs">
                {bookings.filter(b => b.status === 'pending').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Booking List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
            <Calendar className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No bookings found</h3>
            <p className="text-gray-500 dark:text-gray-400">You don't have any {activeTab !== 'all' ? activeTab : ''} booking requests right now.</p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div key={booking.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col md:flex-row">
              
              {/* Main Booking Details */}
              <div className="p-6 flex-1 border-b md:border-b-0 md:border-r border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                        {booking.clientName}
                      </h2>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium 
                        ${booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' : ''}
                        ${booking.status === 'accepted' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : ''}
                        ${booking.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' : ''}
                      `}>
                        {booking.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-1">{booking.eventType}</p>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    Req: {booking.requestedAt}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-4">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <Calendar className="w-4 h-4 mr-2 text-gray-400" /> {booking.date}
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <Clock className="w-4 h-4 mr-2 text-gray-400" /> {booking.time}
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <Users className="w-4 h-4 mr-2 text-gray-400" /> {booking.guests} Guests
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" /> <span className="truncate">{booking.location}</span>
                  </div>
                </div>

                {booking.message && (
                  <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg text-sm text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-800">
                    <span className="font-semibold block mb-1">Client Message:</span>
                    "{booking.message}"
                  </div>
                )}
              </div>

              {/* Action & Financial Side */}
              <div className="p-6 md:w-64 bg-gray-50 dark:bg-gray-800/50 flex flex-col justify-between">
                <div>
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider mb-1">Total Package</p>
                    <div className="flex items-center text-xl font-bold text-gray-900 dark:text-white">
                      <IndianRupee className="w-5 h-5 mr-0.5" /> {booking.totalAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="mb-6">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider mb-1">Advance Token</p>
                    <div className="flex items-center text-lg font-semibold text-green-600 dark:text-green-400">
                      <IndianRupee className="w-4 h-4 mr-0.5" /> {booking.tokenAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                {booking.status === 'pending' ? (
                  <div className="space-y-2 mt-auto">
                    <button 
                      onClick={() => handleStatusChange(booking.id, 'accepted')}
                      className="w-full flex items-center justify-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors shadow-sm"
                    >
                      <Check className="w-4 h-4 mr-2" /> Accept Booking
                    </button>
                    <button 
                      onClick={() => handleStatusChange(booking.id, 'rejected')}
                      className="w-full flex items-center justify-center px-4 py-2 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg font-medium transition-colors"
                    >
                      <X className="w-4 h-4 mr-2" /> Decline
                    </button>
                  </div>
                ) : (
                  <div className="mt-auto">
                    <button className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors">
                      View Full Details
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
