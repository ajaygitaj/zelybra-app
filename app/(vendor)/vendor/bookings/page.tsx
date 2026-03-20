'use client';

import { useState } from 'react';
import { Check, X, Calendar, Clock, MapPin, Users, IndianRupee } from 'lucide-react';
import { useVendorBookings, useUpdateBookingStatus } from '@/zelybra-vendor/modules/bookings/bookings.hooks';

type Booking = {
 id: string;
 clientName: string;
 eventType: string;
 date: string;
 guests: number;
 location: string;
 status: string;
 totalAmount: number;
 tokenAmount: number;
 requestedAt: string;
 message: string;
};

export default function BookingInbox() {
 const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'accepted'>('all');
 const { data: bookings = [], isLoading } = useVendorBookings() as { data: Booking[]; isLoading: boolean };
 const updateStatus = useUpdateBookingStatus();

 const handleStatusChange = (id: string, newStatus: string) => {
   updateStatus.mutate({ id, status: newStatus });
 };

 const filteredBookings = bookings.filter(b =>
   activeTab === 'all' ? true : b.status === activeTab
 );

 return (
 <div className="space-y-6 max-w-5xl mx-auto">
 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end">
 <div>
 <h1 className="text-2xl font-bold text-gray-900">Booking Inbox</h1>
 <p className="text-gray-500 mt-1">Manage your incoming requests and active events.</p>
 </div>
 </div>

 {/* Tabs */}
 <div className="flex space-x-1 border-b border-gray-200">
 {(['all', 'pending', 'accepted'] as const).map((tab) => (
 <button
 key={tab}
 onClick={() => setActiveTab(tab)}
 className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
 activeTab === tab
 ? 'border-purple-600 text-purple-600 '
 : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 '
 }`}
 >
 {tab.charAt(0).toUpperCase() + tab.slice(1)}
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
 {isLoading ? (
   Array.from({ length: 3 }).map((_, i) => (
     <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-3">
       <div className="flex justify-between">
         <div className="space-y-2">
           <div className="h-5 w-36 bg-gray-100 rounded animate-pulse" />
           <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
         </div>
         <div className="h-6 w-16 bg-gray-100 rounded-full animate-pulse" />
       </div>
       <div className="grid grid-cols-2 gap-3">
         {Array.from({ length: 4 }).map((_, j) => (
           <div key={j} className="h-3 w-28 bg-gray-100 rounded animate-pulse" />
         ))}
       </div>
     </div>
   ))
 ) : filteredBookings.length === 0 ? (
 <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
 <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-3" />
 <h3 className="text-lg font-medium text-gray-900">No bookings found</h3>
 <p className="text-gray-500">You don&apos;t have any {activeTab !== 'all' ? activeTab : ''} booking requests right now.</p>
 </div>
 ) : (
 filteredBookings.map((booking) => (
 <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col md:flex-row">

 {/* Main Booking Details */}
 <div className="p-6 flex-1 border-b md:border-b-0 md:border-r border-gray-100">
 <div className="flex justify-between items-start mb-4">
 <div>
 <div className="flex items-center space-x-2">
 <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
 {booking.clientName}
 </h2>
 <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium
 ${booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800 ' : ''}
 ${booking.status === 'accepted' ? 'bg-green-100 text-green-800 ' : ''}
 ${booking.status === 'rejected' ? 'bg-red-100 text-red-800 ' : ''}
 `}>
 {booking.status.toUpperCase()}
 </span>
 </div>
 <p className="text-sm font-medium text-gray-600 mt-1">{booking.eventType}</p>
 </div>
 <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
 Req: {booking.requestedAt}
 </span>
 </div>

 <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-4">
 <div className="flex items-center text-sm text-gray-600">
 <Calendar className="w-4 h-4 mr-2 text-gray-400" /> {booking.date}
 </div>
 <div className="flex items-center text-sm text-gray-600">
 <Clock className="w-4 h-4 mr-2 text-gray-400" /> Req. {booking.requestedAt}
 </div>
 <div className="flex items-center text-sm text-gray-600">
 <Users className="w-4 h-4 mr-2 text-gray-400" /> {booking.guests} Guests
 </div>
 <div className="flex items-center text-sm text-gray-600">
 <MapPin className="w-4 h-4 mr-2 text-gray-400" /> <span className="truncate">{booking.location}</span>
 </div>
 </div>

 {booking.message && (
 <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600 border border-gray-100 ">
 <span className="font-semibold block mb-1">Client Message:</span>
 &quot;{booking.message}&quot;
 </div>
 )}
 </div>

 {/* Action & Financial Side */}
 <div className="p-6 md:w-64 bg-gray-50 /50 flex flex-col justify-between">
 <div>
 <div className="mb-4">
 <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Total Package</p>
 <div className="flex items-center text-xl font-bold text-gray-900">
 <IndianRupee className="w-5 h-5 mr-0.5" /> {booking.totalAmount.toLocaleString('en-IN')}
 </div>
 </div>
 <div className="mb-6">
 <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Advance Token</p>
 <div className="flex items-center text-lg font-semibold text-green-600 ">
 <IndianRupee className="w-4 h-4 mr-0.5" /> {booking.tokenAmount.toLocaleString('en-IN')}
 </div>
 </div>
 </div>

 {booking.status === 'pending' ? (
 <div className="space-y-2 mt-auto">
 <button
 onClick={() => handleStatusChange(booking.id, 'accepted')}
 className="w-full flex items-center justify-center px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl font-semibold transition-all shadow-md shadow-purple-500/20"
 >
 <Check className="w-4 h-4 mr-2" /> Accept Booking
 </button>
 <button
 onClick={() => handleStatusChange(booking.id, 'rejected')}
 className="w-full flex items-center justify-center px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
 >
 <X className="w-4 h-4 mr-2" /> Decline
 </button>
 </div>
 ) : (
 <div className="mt-auto">
 <button className="w-full px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg font-medium transition-colors">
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
