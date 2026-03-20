'use client';

import { useState, useEffect } from 'react';
import {
  Ticket, Plus, Eye, MousePointerClick, Users, CalendarDays, MapPin,
  Clock, X, Upload, IndianRupee, TrendingUp, Edit, Trash2, MoreVertical,
  CheckCircle, AlertCircle, Loader2
} from 'lucide-react';

// ─── TYPES ─────────────────────────────────────────────────────────────────────
interface EventTicketTier {
  name: string;
  price: number;
  quantity: number;
  sold: number;
}

interface VendorEvent {
  id: string;
  title: string;
  venue: string;
  city: string;
  date: string;
  time: string;
  category: string;
  description: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'live' | 'ended';
  ticketTiers: EventTicketTier[];
  views: number;
  clicks: number;
  leads: number;
  image: string | null;
}

// ─── MOCK DATA REMOVED ────────────────────────────────────────────────────────

const CATEGORIES = ['Party', 'Wedding', 'Concert', 'Corporate', 'Exhibition', 'Workshop', 'College Fest', 'Food & Drink'];

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  draft:    { label: 'Draft', color: 'bg-stone-100 text-stone-600', icon: Edit },
  pending:  { label: 'Pending Review', color: 'bg-amber-100 text-amber-700', icon: Clock },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700', icon: AlertCircle },
  live:     { label: 'Live Now', color: 'bg-emerald-100 text-emerald-700', icon: TrendingUp },
  ended:    { label: 'Ended', color: 'bg-stone-100 text-stone-500', icon: Clock },
};

// ─── PAGE COMPONENT ────────────────────────────────────────────────────────────
export default function VendorEventsPage() {
  const [events, setEvents] = useState<VendorEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<VendorEvent | null>(null);

  // Form state
  const [form, setForm] = useState({
    title: '', venue: '', city: '', date: '', time: '', category: CATEGORIES[0],
    description: '', tierName: 'General', tierPrice: '', tierQty: ''
  });
  const [tiers, setTiers] = useState<EventTicketTier[]>([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/vendor/events');
      if (res.ok) {
        const body = await res.json();
        if (body.success) {
          setEvents(body.data);
        }
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addTier = () => {
    if (!form.tierName || !form.tierQty) return;
    setTiers(prev => [...prev, {
      name: form.tierName,
      price: Number(form.tierPrice) || 0,
      quantity: Number(form.tierQty),
      sold: 0,
    }]);
    setForm(f => ({ ...f, tierName: '', tierPrice: '', tierQty: '' }));
  };

  const handleCreate = async () => {
    if (!form.title || !form.venue || !form.date || tiers.length === 0) return;
    setIsSubmitting(true);
    try {
      const newEventPayload = {
        title: form.title, 
        venue: form.venue, 
        city: form.city, 
        date: form.date, 
        time: form.time,
        category: form.category, 
        description: form.description, 
        ticketTiers: tiers, 
        isFree: tiers.every(t => t.price === 0),
        coverImage: null // Will handle file upload in another iteration
      };

      const res = await fetch('/api/vendor/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEventPayload)
      });

      if (res.ok) {
        fetchEvents();
        setShowCreateModal(false);
        setForm({ title: '', venue: '', city: '', date: '', time: '', category: CATEGORIES[0], description: '', tierName: 'General', tierPrice: '', tierQty: '' });
        setTiers([]);
      }
    } catch (error) {
      console.error('Failed to create event:', error);
    } finally {
      setIsSubmitting(true);
    }
  };

  // Aggregate stats
  const totalViews = events.reduce((s, e) => s + e.views, 0);
  const totalClicks = events.reduce((s, e) => s + e.clicks, 0);
  const totalLeads = events.reduce((s, e) => s + e.leads, 0);
  const totalTicketsSold = events.reduce((s, e) => s + e.ticketTiers.reduce((ts, t) => ts + t.sold, 0), 0);

  return (
    <div className="min-h-screen bg-stone-50 p-4 md:p-8 pt-20 md:pt-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
            <Ticket className="text-pink-600" size={24} /> Events Manager
          </h1>
          <p className="text-stone-500 text-sm mt-1">Create, promote, and track your live events.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-pink-700 transition-colors shadow-lg shadow-pink-600/20"
        >
          <Plus size={18} /> Create Event
        </button>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Views', value: totalViews.toLocaleString(), icon: <Eye size={20} className="text-blue-500" />, bg: 'bg-blue-50' },
          { label: 'Total Clicks', value: totalClicks.toLocaleString(), icon: <MousePointerClick size={20} className="text-purple-500" />, bg: 'bg-purple-50' },
          { label: 'Leads Generated', value: totalLeads.toLocaleString(), icon: <Users size={20} className="text-emerald-500" />, bg: 'bg-emerald-50' },
          { label: 'Tickets Sold', value: totalTicketsSold.toLocaleString(), icon: <Ticket size={20} className="text-pink-500" />, bg: 'bg-pink-50' },
        ].map(stat => (
          <div key={stat.label} className={`${stat.bg} rounded-2xl p-4 md:p-5`}>
            <div className="flex items-center gap-2 mb-2">{stat.icon} <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">{stat.label}</span></div>
            <div className="text-2xl font-bold text-stone-900">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Event List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-pink-600" size={32} /></div>
        ) : events.map(ev => {
          const status = STATUS_MAP[ev.status] || STATUS_MAP.draft;
          const StatusIcon = status.icon;
          const revenue = ev.ticketTiers.reduce((s, t) => s + t.price * t.sold, 0);
          return (
            <div key={ev.id} onClick={() => setSelectedEvent(ev)} className="bg-white border border-stone-200/80 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row gap-4 cursor-pointer hover:border-pink-300 hover:shadow-md transition-all">
              {/* Image */}
              <div className="w-full md:w-40 h-28 md:h-auto bg-stone-100 rounded-xl overflow-hidden flex-shrink-0">
                {ev.image ? <img src={ev.image} alt={ev.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-stone-300"><Ticket size={32} /></div>}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${status.color}`}>
                    <StatusIcon size={12} /> {status.label}
                  </span>
                  <span className="text-stone-400 text-xs">{ev.category}</span>
                </div>
                <h3 className="text-lg font-bold text-stone-900 truncate">{ev.title}</h3>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-stone-500 text-sm mt-1">
                  <span className="flex items-center gap-1"><MapPin size={13} /> {ev.venue}, {ev.city}</span>
                  <span className="flex items-center gap-1"><CalendarDays size={13} /> {new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span className="flex items-center gap-1"><Clock size={13} /> {ev.time}</span>
                </div>
              </div>

              {/* Stats */}
              <div className="flex md:flex-col items-center md:items-end gap-4 md:gap-1 text-sm flex-shrink-0">
                <div className="text-stone-400 flex items-center gap-1"><Eye size={14} /> {ev.views}</div>
                <div className="text-stone-400 flex items-center gap-1"><Ticket size={14} /> {ev.ticketTiers.reduce((s, t) => s + t.sold, 0)} sold</div>
                {revenue > 0 && <div className="text-emerald-600 font-bold flex items-center gap-1"><IndianRupee size={14} /> {revenue.toLocaleString()}</div>}
              </div>
            </div>
          );
        })}

        {events.length === 0 && (
          <div className="text-center py-20 text-stone-400">
            <Ticket size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-medium">No events yet</p>
            <p className="text-sm">Create your first event to start driving attendance.</p>
          </div>
        )}
      </div>

      {/* ═══════ CREATE EVENT MODAL ═══════ */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
          <div className="relative w-full max-w-2xl bg-white rounded-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-stone-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <h2 className="text-xl font-bold text-stone-900">Create New Event</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-stone-100 rounded-full"><X size={20} /></button>
            </div>

            <div className="p-6 space-y-5">
              {/* Title */}
              <div>
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">Event Title</label>
                <input type="text" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} placeholder="e.g. DJ Night: Neon Rave" className="w-full border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500" />
              </div>

              {/* Venue + City */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">Venue</label>
                  <input type="text" value={form.venue} onChange={e => setForm(f => ({...f, venue: e.target.value}))} placeholder="e.g. Skybar Rooftop" className="w-full border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">City</label>
                  <input type="text" value={form.city} onChange={e => setForm(f => ({...f, city: e.target.value}))} placeholder="e.g. Kochi" className="w-full border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500" />
                </div>
              </div>

              {/* Date + Time + Category */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">Date</label>
                  <input type="date" value={form.date} onChange={e => setForm(f => ({...f, date: e.target.value}))} className="w-full border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">Time</label>
                  <input type="time" value={form.time} onChange={e => setForm(f => ({...f, time: e.target.value}))} className="w-full border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))} className="w-full border border-stone-200 rounded-xl px-4 py-3 text-stone-900 bg-white focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={3} placeholder="What's this event about?" className="w-full border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 resize-none" />
              </div>

              {/* Ticket Tiers */}
              <div>
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-2">Ticket Tiers</label>
                {tiers.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {tiers.map((t, i) => (
                      <div key={i} className="flex items-center justify-between bg-stone-50 rounded-xl px-4 py-2.5 text-sm">
                        <span className="font-medium text-stone-900">{t.name}</span>
                        <div className="flex items-center gap-4 text-stone-500">
                          <span>{t.price === 0 ? 'FREE' : `₹${t.price}`}</span>
                          <span>{t.quantity} tickets</span>
                          <button onClick={() => setTiers(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input type="text" value={form.tierName} onChange={e => setForm(f => ({...f, tierName: e.target.value}))} placeholder="Tier name" className="flex-1 border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500" />
                  <input type="number" value={form.tierPrice} onChange={e => setForm(f => ({...f, tierPrice: e.target.value}))} placeholder="Price (0=free)" className="w-24 border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500" />
                  <input type="number" value={form.tierQty} onChange={e => setForm(f => ({...f, tierQty: e.target.value}))} placeholder="Qty" className="w-20 border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500" />
                  <button onClick={addTier} className="px-4 py-2.5 bg-stone-900 text-white rounded-xl text-sm font-semibold hover:bg-stone-800"><Plus size={16} /></button>
                </div>
              </div>

              {/* Upload */}
              <div>
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">Cover Image</label>
                <div className="border-2 border-dashed border-stone-200 rounded-xl p-8 text-center cursor-pointer hover:border-pink-400 transition-colors">
                  <Upload size={32} className="mx-auto text-stone-300 mb-2" />
                  <p className="text-sm text-stone-400">Click to upload or drag & drop</p>
                  <p className="text-xs text-stone-300 mt-1">JPG, PNG, WebP up to 5MB</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-stone-100 px-6 py-4 flex gap-3 rounded-b-2xl">
              <button onClick={() => setShowCreateModal(false)} disabled={isSubmitting} className="flex-1 py-3 border border-stone-200 rounded-xl text-stone-600 font-semibold hover:bg-stone-50 transition-colors disabled:opacity-50">Cancel</button>
              <button onClick={handleCreate} disabled={!form.title || !form.venue || !form.date || tiers.length === 0 || isSubmitting} className="flex-1 py-3 bg-pink-600 text-white rounded-xl font-semibold hover:bg-pink-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                {isSubmitting ? <Loader2 className="animate-spin mx-auto" size={20} /> : 'Submit for Review'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════ EVENT DETAIL DRAWER ═══════ */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedEvent(null)} />
          <div className="relative w-full max-w-2xl bg-white rounded-t-2xl md:rounded-2xl max-h-[85vh] overflow-y-auto shadow-2xl">
            <button onClick={() => setSelectedEvent(null)} className="absolute top-4 right-4 z-10 p-2 bg-stone-100 rounded-full hover:bg-stone-200"><X size={18} /></button>

            {/* Image */}
            {selectedEvent.image && (
              <div className="h-48 md:h-56">
                <img src={selectedEvent.image} alt={selectedEvent.title} className="w-full h-full object-cover rounded-t-2xl" />
              </div>
            )}

            <div className="p-6">
              <div className="flex items-center gap-2 mb-2">
                {(() => { const s = STATUS_MAP[selectedEvent.status]; const I = s.icon; return <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-md ${s.color}`}><I size={12} /> {s.label}</span>; })()}
              </div>
              <h2 className="text-2xl font-bold text-stone-900 mb-1">{selectedEvent.title}</h2>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-stone-500 text-sm mb-6">
                <span className="flex items-center gap-1"><MapPin size={13} /> {selectedEvent.venue}, {selectedEvent.city}</span>
                <span className="flex items-center gap-1"><CalendarDays size={13} /> {new Date(selectedEvent.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>

              {/* Performance */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-blue-50 rounded-xl p-3 text-center"><Eye size={18} className="mx-auto text-blue-500 mb-1" /><div className="text-lg font-bold text-stone-900">{selectedEvent.views}</div><div className="text-[10px] text-stone-400 uppercase tracking-wider">Views</div></div>
                <div className="bg-purple-50 rounded-xl p-3 text-center"><MousePointerClick size={18} className="mx-auto text-purple-500 mb-1" /><div className="text-lg font-bold text-stone-900">{selectedEvent.clicks}</div><div className="text-[10px] text-stone-400 uppercase tracking-wider">Clicks</div></div>
                <div className="bg-emerald-50 rounded-xl p-3 text-center"><Users size={18} className="mx-auto text-emerald-500 mb-1" /><div className="text-lg font-bold text-stone-900">{selectedEvent.leads}</div><div className="text-[10px] text-stone-400 uppercase tracking-wider">Leads</div></div>
              </div>

              {/* Ticket Tiers */}
              <h3 className="text-sm font-bold text-stone-900 mb-3">Ticket Sales</h3>
              <div className="space-y-3">
                {selectedEvent.ticketTiers.map((tier, i) => {
                  const pct = tier.quantity > 0 ? Math.round((tier.sold / tier.quantity) * 100) : 0;
                  return (
                    <div key={i} className="bg-stone-50 rounded-xl p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-stone-900">{tier.name}</span>
                        <span className="text-sm text-stone-500">{tier.price === 0 ? 'FREE' : `₹${tier.price.toLocaleString()}`}</span>
                      </div>
                      <div className="w-full bg-stone-200 rounded-full h-2 mb-1">
                        <div className={`h-2 rounded-full transition-all ${pct > 80 ? 'bg-red-500' : pct > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-stone-400">
                        <span>{tier.sold} / {tier.quantity} sold</span>
                        <span>{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Revenue */}
              {(() => {
                const rev = selectedEvent.ticketTiers.reduce((s, t) => s + t.price * t.sold, 0);
                return rev > 0 ? (
                  <div className="mt-6 bg-pink-50 rounded-xl p-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-pink-700">Total Revenue</span>
                    <span className="text-2xl font-bold text-pink-700 flex items-center gap-1"><IndianRupee size={18} /> {rev.toLocaleString()}</span>
                  </div>
                ) : null;
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
