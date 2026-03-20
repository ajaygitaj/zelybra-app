'use client';

import { useEffect, useState } from 'react';
import { Ticket, Star, TrendingUp, CheckCircle, XCircle, Search, Filter, MoreVertical, Eye, MousePointerClick, Check, X, ShieldAlert, Award, Loader2 } from 'lucide-react';

interface AdminEvent {
  id: string;
  vendorName: string;
  title: string;
  category: string;
  date: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'live' | 'completed';
  views: number;
  clicks: number;
  revenue: number;
  placement: 'standard' | 'hero' | 'spotlight';
  vendor?: {
    businessName: string;
  };
  ticketTiers?: any[];
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending Review', color: 'text-amber-600', bg: 'bg-amber-100' },
  approved: { label: 'Approved', color: 'text-blue-600', bg: 'bg-blue-100' },
  live: { label: 'Live Now', color: 'text-emerald-600', bg: 'bg-emerald-100' },
  rejected: { label: 'Rejected', color: 'text-rose-600', bg: 'bg-rose-100' },
};

const PLACEMENT_CONFIG: Record<string, { label: string; icon: any; color: string }> = {
  standard: { label: 'Standard', icon: null, color: 'text-slate-400' },
  hero: { label: 'Hero Carousel', icon: Star, color: 'text-amber-500' },
  spotlight: { label: 'Spotlight Feed', icon: Award, color: 'text-purple-500' },
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/admin/events');
      if (res.ok) {
        const body = await res.json();
        if (body.success) {
          const formatted = body.data.map((e: any) => ({
            ...e,
            vendorName: e.vendor?.businessName || 'Unknown Vendor',
            revenue: e.ticketTiers?.reduce((s:number, t:any) => s + (t.price * t.soldCount), 0) || 0
          }));
          setEvents(formatted);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Dashboard Aggregates
  const pendingCount = events.filter(e => e.status === 'pending').length;
  const liveCount = events.filter(e => e.status === 'live').length;
  const totalRevenue = events.reduce((sum, e) => sum + e.revenue, 0);

  const handleStatusUpdate = async (id: string, newStatus: AdminEvent['status']) => {
    const event = events.find(e => e.id === id);
    if (!event) return;
    
    // Optimistic UI
    setEvents(events.map(e => e.id === id ? { ...e, status: newStatus } : e));
    
    try {
      await fetch(`/api/admin/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, placement: event.placement })
      });
    } catch (err) {
      console.error(err);
      fetchEvents(); // Re-fetch on error
    }
  };

  const handlePlacementUpdate = async (id: string, newPlacement: AdminEvent['placement']) => {
    const event = events.find(e => e.id === id);
    if (!event) return;

    // Optimistic UI
    setEvents(events.map(e => e.id === id ? { ...e, placement: newPlacement } : e));

    try {
      await fetch(`/api/admin/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: event.status, placement: newPlacement })
      });
    } catch (err) {
      console.error(err);
      fetchEvents(); // Re-fetch on error
    }
  };

  const filteredEvents = events.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || e.vendorName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || e.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Events Command Center</h1>
          <p className="text-slate-500 mt-1">Manage event listings, approve vendors, and assign premium placements.</p>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending Review</h3>
            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500"><ShieldAlert size={20} /></div>
          </div>
          <div className="text-3xl font-bold text-slate-900">{pendingCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Live Events</h3>
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500"><TrendingUp size={20} /></div>
          </div>
          <div className="text-3xl font-bold text-slate-900">{liveCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Active Hero Slots</h3>
            <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-500"><Star size={20} /></div>
          </div>
          <div className="text-3xl font-bold text-slate-900">{events.filter(e => e.placement === 'hero').length} / 5</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Est. Revenue</h3>
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500"><Ticket size={20} /></div>
          </div>
          <div className="text-3xl font-bold text-slate-900">₹{(totalRevenue / 1000).toFixed(1)}K</div>
        </div>
      </div>

      {/* Main Table Area */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {/* Table Filters */}
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search events or vendors..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="text-slate-400" size={18} />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full md:w-48 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Review ({pendingCount})</option>
              <option value="live">Live Now</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4 font-semibold">Event & Vendor</th>
                <th className="px-6 py-4 font-semibold">Date & Category</th>
                <th className="px-6 py-4 font-semibold">Placement</th>
                <th className="px-6 py-4 font-semibold text-right">Metrics (Est. Rev)</th>
                <th className="px-6 py-4 font-semibold text-center">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <Loader2 className="animate-spin mx-auto text-indigo-600 mb-2" size={32} />
                    <p className="text-sm">Loading events...</p>
                  </td>
                </tr>
              ) : filteredEvents.map((ev) => {
                const sConf = STATUS_CONFIG[ev.status];
                const pConf = PLACEMENT_CONFIG[ev.placement];
                const PIcon = pConf.icon;
                return (
                  <tr key={ev.id} className="hover:bg-slate-50 transition-colors">
                    {/* Event & Vendor */}
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{ev.title}</div>
                      <div className="text-slate-500 text-xs mt-0.5">{ev.vendorName}</div>
                    </td>
                    
                    {/* Date & Category */}
                    <td className="px-6 py-4">
                      <div className="text-slate-900">{new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      <div className="text-slate-500 text-xs mt-0.5">{ev.category}</div>
                    </td>

                    {/* Placement Control */}
                    <td className="px-6 py-4">
                       <select 
                          value={ev.placement}
                          onChange={(e) => handlePlacementUpdate(ev.id, e.target.value as AdminEvent['placement'])}
                          className={`text-xs font-semibold py-1.5 px-2 rounded-md border ${ev.placement !== 'standard' ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-600'} focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                        >
                          <option value="standard">Standard Listing</option>
                          <option value="hero">👑 Hero Carousel</option>
                          <option value="spotlight">⭐ Spotlight Feed</option>
                       </select>
                    </td>

                    {/* Metrics */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3 text-xs text-slate-500 mb-1">
                        <span className="flex items-center gap-1"><Eye size={12}/> {ev.views}</span>
                        <span className="flex items-center gap-1"><MousePointerClick size={12}/> {ev.clicks}</span>
                      </div>
                      <div className="font-semibold text-emerald-600">₹{ev.revenue.toLocaleString()}</div>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${sConf.bg} ${sConf.color}`}>
                        {sConf.label}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      {ev.status === 'pending' || ev.status === 'rejected' ? (
                        <div className="flex items-center justify-end gap-2">
                           <button onClick={() => handleStatusUpdate(ev.id, 'approved')} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-md transition" title="Approve Event">
                             <CheckCircle size={18} />
                           </button>
                           {ev.status === 'pending' && (
                             <button onClick={() => handleStatusUpdate(ev.id, 'rejected')} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-md transition" title="Reject Event">
                               <XCircle size={18} />
                             </button>
                           )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                           <button onClick={() => handleStatusUpdate(ev.id, 'live')} className={`px-3 py-1 text-xs font-semibold rounded-md ${ev.status === 'live' ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700'} transition`} disabled={ev.status === 'live'}>
                             Set Live
                           </button>
                           <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition">
                             <MoreVertical size={18} />
                           </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              
              {!isLoading && filteredEvents.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <Ticket className="mx-auto mb-3 opacity-20" size={40} />
                    <p className="text-base font-medium">No events found matching your criteria.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
