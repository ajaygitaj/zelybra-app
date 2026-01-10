
import React from 'react';
import {
  LogOut, Calendar, Heart, ShieldCheck, ChevronRight,
  CreditCard, Headphones, Clock, Star, MapPin, Bell, CheckCircle2, MoreHorizontal
} from 'lucide-react';
import { User, Booking, BookingStatus, CELEBRATION_LABELS } from '../types';

interface ProfileViewProps {
  user: User;
  onLogout: () => void;
  bookings?: Booking[];
  onNavigate?: (page: string) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onLogout, bookings = [], onNavigate }) => {
  const upcomingEvents = bookings.filter(b =>
    [BookingStatus.TokenPaid, BookingStatus.VendorConfirmed, BookingStatus.FinalPaymentPending, BookingStatus.EventDay].includes(b.status)
  );
  const pastEvents = bookings.filter(b => [BookingStatus.Completed, BookingStatus.Cancelled].includes(b.status));
  const pendingConfirmations = bookings.filter(b => b.status === BookingStatus.TokenPaid);

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.TokenPaid: return 'bg-amber-50 text-amber-600 border-amber-100';
      case BookingStatus.VendorConfirmed: return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case BookingStatus.FinalPaymentPending: return 'bg-blue-50 text-blue-600 border-blue-100';
      case BookingStatus.EventDay: return 'bg-pink-50 text-pink-600 border-pink-100';
      case BookingStatus.Completed: return 'bg-stone-50 text-stone-600 border-stone-100';
      case BookingStatus.Cancelled: return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-stone-50 text-stone-400 border-stone-100';
    }
  };

  const getStatusLabel = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.TokenPaid: return 'Token Paid';
      case BookingStatus.VendorConfirmed: return 'Confirmed';
      case BookingStatus.FinalPaymentPending: return 'Payment Due';
      case BookingStatus.EventDay: return 'Today!';
      case BookingStatus.Completed: return 'Completed';
      case BookingStatus.Cancelled: return 'Cancelled';
      default: return status;
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
      {/* User Header */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-stone-100 mb-6">
        <div className="bg-stone-950 p-6 md:p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-pink-600/20 rounded-full blur-[60px] -mr-24 -mt-24" />

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-5">
            <div className="relative">
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                className="w-20 h-20 md:w-24 md:h-24 rounded-xl object-cover border-2 border-white/20"
                alt={user.name}
              />
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 p-1.5 rounded-lg">
                <ShieldCheck size={12} className="text-white" />
              </div>
            </div>

            <div className="text-center md:text-left flex-grow">
              <h1 className="text-xl md:text-2xl font-display font-bold mb-1">{user.name}</h1>
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-2 text-white/50 text-sm mb-3">
                <span className="flex items-center gap-1"><MapPin size={12} /> {user.city}</span>
                <span className="w-1 h-1 rounded-full bg-white/30" />
                <span>{user.phone}</span>
              </div>
              <span className="inline-block bg-white/10 px-3 py-1 rounded-lg text-xs font-medium">Verified Member</span>
            </div>

            <button onClick={() => onNavigate?.('settings')} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
              <MoreHorizontal size={18} className="text-white/60" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 divide-x divide-stone-100">
          <button onClick={() => onNavigate?.('bookings')} className="p-5 text-center hover:bg-stone-50 transition-colors">
            <div className="text-2xl font-bold text-stone-900 mb-0.5">{upcomingEvents.length}</div>
            <div className="text-xs text-stone-400">Upcoming</div>
          </button>
          <button onClick={() => onNavigate?.('bookings')} className="p-5 text-center hover:bg-stone-50 transition-colors">
            <div className="text-2xl font-bold text-stone-900 mb-0.5">{pastEvents.length}</div>
            <div className="text-xs text-stone-400">Completed</div>
          </button>
          <button onClick={() => onNavigate?.('favorites')} className="p-5 text-center hover:bg-stone-50 transition-colors">
            <div className="text-2xl font-bold text-stone-900 mb-0.5 flex items-center justify-center gap-1">
              <Star size={14} className="text-amber-400 fill-amber-400" /> 4.9
            </div>
            <div className="text-xs text-stone-400">Rating</div>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Pending Alert */}
        {pendingConfirmations.length > 0 && (
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-600"><Bell size={18} /></div>
            <div className="flex-grow">
              <div className="font-medium text-amber-900 text-sm">Awaiting Confirmation</div>
              <div className="text-xs text-amber-700">{pendingConfirmations.length} booking(s) pending</div>
            </div>
            <ChevronRight size={16} className="text-amber-400" />
          </div>
        )}

        {/* Upcoming Events */}
        <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-pink-50 rounded-lg text-pink-600"><Calendar size={16} /></div>
              <h2 className="font-semibold text-stone-900">Upcoming Events</h2>
            </div>
            <button onClick={() => onNavigate?.('bookings')} className="text-xs text-pink-600 font-medium">View All</button>
          </div>

          {upcomingEvents.length > 0 ? (
            <div className="divide-y divide-stone-50">
              {upcomingEvents.slice(0, 3).map((booking) => (
                <div key={booking.id} className="p-4 flex items-center gap-3 hover:bg-stone-50 transition-colors">
                  <img src={booking.vendorImage} className="w-12 h-12 rounded-lg object-cover" alt={booking.vendorName} />
                  <div className="flex-grow">
                    <div className="font-medium text-stone-900 text-sm">{booking.vendorName}</div>
                    <div className="flex items-center gap-2 text-xs text-stone-400">
                      <span>{new Date(booking.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                      <span className="w-1 h-1 rounded-full bg-stone-200" />
                      <span>{CELEBRATION_LABELS[booking.celebrationType] || booking.celebrationType}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-md text-[10px] font-semibold border ${getStatusColor(booking.status)}`}>
                    {getStatusLabel(booking.status)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-3">
                <Calendar size={20} className="text-stone-300" />
              </div>
              <div className="text-stone-400 text-sm mb-2">No upcoming events</div>
              <button onClick={() => onNavigate?.('home')} className="text-pink-600 text-sm font-medium hover:underline">
                Start planning →
              </button>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => onNavigate?.('payments')} className="bg-white rounded-xl border border-stone-100 p-4 text-left hover:border-pink-200 transition-all group">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600"><CreditCard size={18} /></div>
              <ChevronRight size={14} className="text-stone-300 group-hover:text-pink-600" />
            </div>
            <div className="font-medium text-stone-900 text-sm">Payments</div>
            <div className="text-xs text-stone-400">Token & Invoices</div>
          </button>

          <button onClick={() => onNavigate?.('support')} className="bg-white rounded-xl border border-stone-100 p-4 text-left hover:border-pink-200 transition-all group">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Headphones size={18} /></div>
              <ChevronRight size={14} className="text-stone-300 group-hover:text-pink-600" />
            </div>
            <div className="font-medium text-stone-900 text-sm">Support</div>
            <div className="text-xs text-stone-400">Help & Disputes</div>
          </button>

          <button onClick={() => onNavigate?.('bookings')} className="bg-white rounded-xl border border-stone-100 p-4 text-left hover:border-pink-200 transition-all group">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-stone-50 rounded-lg text-stone-600"><CheckCircle2 size={18} /></div>
              <ChevronRight size={14} className="text-stone-300 group-hover:text-pink-600" />
            </div>
            <div className="font-medium text-stone-900 text-sm">Past Events</div>
            <div className="text-xs text-stone-400">{pastEvents.length} Completed</div>
          </button>

          <button onClick={() => onNavigate?.('favorites')} className="bg-white rounded-xl border border-stone-100 p-4 text-left hover:border-pink-200 transition-all group">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-pink-50 rounded-lg text-pink-600"><Heart size={18} /></div>
              <ChevronRight size={14} className="text-stone-300 group-hover:text-pink-600" />
            </div>
            <div className="font-medium text-stone-900 text-sm">Saved</div>
            <div className="text-xs text-stone-400">Vendors & Packages</div>
          </button>
        </div>

        {/* Activity */}
        {bookings.length > 0 && (
          <div className="bg-white rounded-xl border border-stone-100 overflow-hidden">
            <div className="flex items-center gap-2 p-4 border-b border-stone-100">
              <div className="p-2 bg-stone-50 rounded-lg text-stone-600"><Clock size={16} /></div>
              <h2 className="font-semibold text-stone-900">Recent Activity</h2>
            </div>
            <div className="p-4 space-y-3">
              {bookings.slice(0, 3).map((booking, idx) => (
                <div key={booking.id} className="flex items-start gap-3">
                  <div className="relative">
                    <div className="w-2 h-2 rounded-full bg-pink-600 mt-1.5" />
                    {idx < Math.min(bookings.length - 1, 2) && (
                      <div className="absolute top-3 left-1 w-px h-full bg-stone-100" />
                    )}
                  </div>
                  <div className="flex-grow pb-2">
                    <div className="text-sm font-medium text-stone-900">{booking.vendorName}</div>
                    <div className="text-xs text-stone-400">
                      {getStatusLabel(booking.status)} • {new Date(booking.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 p-4 rounded-xl text-red-500 font-medium hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
        >
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </div>
  );
};

export default ProfileView;
