
import React, { useState } from 'react';
import { Booking, BookingStatus, Page } from '../types';
import {
  Calendar, Clock, CheckCircle2, XCircle, ChevronDown, ChevronUp,
  MapPin, IndianRupee, Bell, MessageCircle, CreditCard, PartyPopper, Star, Lock, Sparkles
} from 'lucide-react';

interface MyBookingsProps {
  bookings: Booking[];
  setPage: (page: Page) => void;
}

const TIMELINE_STEPS = [
  { status: BookingStatus.TokenPaid, label: 'Token', icon: Lock, color: 'rose' },
  { status: BookingStatus.VendorConfirmed, label: 'Confirmed', icon: CheckCircle2, color: 'blue' },
  { status: BookingStatus.FinalPayment, label: 'Paid', icon: CreditCard, color: 'purple' },
  { status: BookingStatus.EventDay, label: 'Event', icon: PartyPopper, color: 'orange' },
  { status: BookingStatus.Completed, label: 'Done', icon: Star, color: 'emerald' }
];

const getReminders = (booking: Booking) => {
  const reminders = [];
  const eventDate = new Date(booking.serviceDate);
  const today = new Date();
  const daysUntil = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (booking.status === BookingStatus.TokenPaid) {
    reminders.push({ message: 'Waiting for vendor confirmation', icon: <Clock size={12} />, color: 'amber' });
  }
  if (booking.status === BookingStatus.VendorConfirmed && daysUntil <= 30) {
    reminders.push({ message: 'Final payment due soon', icon: <CreditCard size={12} />, color: 'purple' });
  }
  if (daysUntil <= 7 && daysUntil > 0) {
    reminders.push({ message: `${daysUntil} day${daysUntil > 1 ? 's' : ''} until event!`, icon: <PartyPopper size={12} />, color: 'orange' });
  }
  if (booking.status === BookingStatus.Completed) {
    reminders.push({ message: 'Leave a review', icon: <Star size={12} />, color: 'emerald' });
  }
  return reminders;
};

const MyBookings: React.FC<MyBookingsProps> = ({ bookings, setPage }) => {
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);

  const getStatusIndex = (status: BookingStatus) => {
    const idx = TIMELINE_STEPS.findIndex(s => s.status === status);
    return idx >= 0 ? idx : 0;
  };

  const getStepStyles = (stepIndex: number, currentIndex: number, color: string) => {
    if (stepIndex < currentIndex) return { circle: 'bg-emerald-500 text-white', text: 'text-emerald-600' };
    if (stepIndex === currentIndex) {
      const colors: Record<string, { circle: string; text: string }> = {
        rose: { circle: 'bg-rose-600 text-white ring-2 ring-rose-100', text: 'text-rose-600 font-semibold' },
        blue: { circle: 'bg-blue-600 text-white ring-2 ring-blue-100', text: 'text-blue-600 font-semibold' },
        purple: { circle: 'bg-fuchsia-600 text-white ring-2 ring-fuchsia-100', text: 'text-fuchsia-600 font-semibold' },
        orange: { circle: 'bg-orange-500 text-white ring-2 ring-orange-100', text: 'text-orange-600 font-semibold' },
        emerald: { circle: 'bg-emerald-600 text-white ring-2 ring-emerald-100', text: 'text-emerald-600 font-semibold' }
      };
      return colors[color] || colors.rose;
    }
    return { circle: 'bg-white text-stone-300 border-stone-200', text: 'text-stone-400' };
  };

  const sorted = [...bookings].sort((a, b) => new Date(a.serviceDate).getTime() - new Date(b.serviceDate).getTime());
  const upcoming = sorted.filter(b => b.status !== BookingStatus.Completed && b.status !== BookingStatus.Cancelled);
  const past = sorted.filter(b => b.status === BookingStatus.Completed || b.status === BookingStatus.Cancelled);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <span className="inline-block px-3 py-1 bg-rose-50 text-rose-600 rounded-lg text-xs font-medium mb-2">
            <Sparkles size={12} className="inline mr-1" /> Event Timeline
          </span>
          <h1 className="text-3xl font-display font-bold text-stone-800">Your Celebrations</h1>
          <p className="text-stone-500 text-sm">Track every step from booking to celebration.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white px-4 py-3 rounded-xl border border-stone-100 flex items-center gap-3">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><Calendar size={18} /></div>
            <div>
              <div className="text-xs text-stone-400">Upcoming</div>
              <div className="font-bold text-stone-800">{upcoming.length}</div>
            </div>
          </div>
          <div className="bg-white px-4 py-3 rounded-xl border border-stone-100 flex items-center gap-3">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle2 size={18} /></div>
            <div>
              <div className="text-xs text-stone-400">Completed</div>
              <div className="font-bold text-stone-800">{past.length}</div>
            </div>
          </div>
        </div>
      </div>

      {bookings.length > 0 ? (
        <div className="space-y-8">
          {/* Upcoming */}
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-stone-500 mb-4 flex items-center gap-2">
                <Calendar size={14} className="text-rose-500" /> Upcoming Events
              </h2>
              <div className="space-y-4">
                {upcoming.map(booking => {
                  const currentIndex = getStatusIndex(booking.status as BookingStatus);
                  const reminders = getReminders(booking);
                  const isExpanded = expandedBooking === booking.id;

                  return (
                    <div key={booking.id} className="bg-white rounded-2xl border border-stone-100 overflow-hidden hover:shadow-medium transition-all">
                      <div className="p-5">
                        <div className="flex gap-4">
                          <div className="w-28 aspect-[4/3] rounded-xl overflow-hidden flex-shrink-0">
                            <img src={booking.vendorImage} className="w-full h-full object-cover" alt={booking.vendorName} />
                          </div>
                          <div className="flex-grow">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h3 className="font-semibold text-stone-800 mb-1">{booking.vendorName}</h3>
                                <div className="flex items-center gap-3 text-xs text-stone-500">
                                  <span className="flex items-center gap-1"><Calendar size={12} className="text-rose-500" /> {booking.serviceDate}</span>
                                  <span className="flex items-center gap-1"><MapPin size={12} className="text-rose-500" /> {booking.guestCount}</span>
                                  <span className="flex items-center gap-1"><IndianRupee size={12} className="text-rose-500" /> {booking.price}</span>
                                </div>
                              </div>
                              {booking.tokenPaid && (
                                <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md flex items-center gap-1">
                                  <Lock size={10} /> ₹{(booking.tokenAmount || 0).toLocaleString()}
                                </span>
                              )}
                            </div>

                            {/* Timeline */}
                            <div className="flex items-center justify-between mt-4">
                              {TIMELINE_STEPS.map((step, idx) => {
                                const styles = getStepStyles(idx, currentIndex, step.color);
                                const StepIcon = step.icon;
                                return (
                                  <React.Fragment key={step.status}>
                                    <div className="flex flex-col items-center">
                                      <div className={`w-8 h-8 rounded-full border flex items-center justify-center ${styles.circle}`}>
                                        <StepIcon size={14} />
                                      </div>
                                      <span className={`text-[9px] mt-1 ${styles.text}`}>{step.label}</span>
                                    </div>
                                    {idx < TIMELINE_STEPS.length - 1 && (
                                      <div className={`flex-grow h-0.5 mx-1 rounded-full ${idx < currentIndex ? 'bg-emerald-500' : 'bg-stone-200'}`} />
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Reminders */}
                      {reminders.length > 0 && (
                        <div className="px-5 py-3 bg-stone-50 border-t border-stone-100 flex items-center gap-3 flex-wrap">
                          <Bell size={12} className="text-stone-400" />
                          {reminders.map((r, i) => (
                            <span key={i} className={`text-[10px] font-medium px-2 py-1 rounded-md flex items-center gap-1 ${r.color === 'amber' ? 'bg-amber-50 text-amber-700' :
                                r.color === 'purple' ? 'bg-fuchsia-50 text-fuchsia-700' :
                                  r.color === 'orange' ? 'bg-orange-50 text-orange-700' :
                                    r.color === 'emerald' ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-600'
                              }`}>
                              {r.icon} {r.message}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Expand */}
                      <button
                        onClick={() => setExpandedBooking(isExpanded ? null : booking.id)}
                        className="w-full px-5 py-3 bg-stone-950 text-white flex items-center justify-between hover:bg-stone-900 transition-colors"
                      >
                        <span className="text-xs font-medium">{isExpanded ? 'Hide Details' : 'View Actions'}</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      {isExpanded && (
                        <div className="p-5 bg-stone-50 border-t border-stone-100 grid grid-cols-3 gap-3">
                          <button className="flex items-center justify-center gap-2 bg-white p-3 rounded-xl border border-stone-100 hover:border-rose-200 text-sm font-medium text-stone-600 hover:text-rose-600 transition-all">
                            <MessageCircle size={16} /> Message
                          </button>
                          <button className="flex items-center justify-center gap-2 bg-white p-3 rounded-xl border border-stone-100 hover:border-fuchsia-200 text-sm font-medium text-stone-600 hover:text-fuchsia-600 transition-all">
                            <CreditCard size={16} /> Pay
                          </button>
                          <button className="flex items-center justify-center gap-2 bg-white p-3 rounded-xl border border-stone-100 hover:border-red-200 text-sm font-medium text-stone-600 hover:text-red-600 transition-all">
                            <XCircle size={16} /> Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Past */}
          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-stone-400 mb-4 flex items-center gap-2">
                <CheckCircle2 size={14} /> Past Events
              </h2>
              <div className="space-y-3">
                {past.map(booking => (
                  <div key={booking.id} className="bg-white rounded-xl border border-stone-100 p-4 flex items-center gap-4 opacity-80 hover:opacity-100 transition-all">
                    <div className="w-16 aspect-square rounded-lg overflow-hidden">
                      <img src={booking.vendorImage} className="w-full h-full object-cover grayscale" alt={booking.vendorName} />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-medium text-stone-700">{booking.vendorName}</h3>
                      <div className="text-xs text-stone-400">{booking.serviceDate}</div>
                    </div>
                    <span className={`px-2 py-1 rounded-md text-[10px] font-medium ${booking.status === BookingStatus.Completed ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                      }`}>
                      {booking.status === BookingStatus.Completed ? <CheckCircle2 size={10} className="inline mr-1" /> : <XCircle size={10} className="inline mr-1" />}
                      {booking.status}
                    </span>
                    {booking.status === BookingStatus.Completed && (
                      <button className="text-rose-600 text-xs font-medium flex items-center gap-1 hover:gap-1.5 transition-all">
                        Review <Star size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-stone-200">
          <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar size={28} className="text-stone-300" />
          </div>
          <h2 className="text-xl font-semibold text-stone-800 mb-2">No celebrations yet</h2>
          <p className="text-stone-500 text-sm max-w-xs mx-auto mb-6">
            Browse verified vendors and reserve your date with a token.
          </p>
          <button
            onClick={() => setPage(Page.Vendors)}
            className="bg-stone-950 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-rose-600 transition-all"
          >
            Explore Vendors
          </button>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
