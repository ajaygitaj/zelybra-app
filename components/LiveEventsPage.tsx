import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, Clock, ChevronRight, ChevronLeft, Star, Users, Ticket,
  Flame, Navigation, PartyPopper, BadgeDollarSign, Crown, X, 
  Calendar, Share2, Heart, ArrowUpRight, Loader2, Camera, Play
} from 'lucide-react';
import { Page } from '../types';

// Categories filter
const CATEGORIES = [
  { label: 'Parties', emoji: '🎉' },
  { label: 'Concerts', emoji: '🎵' },
  { label: 'Weddings', emoji: '💍' },
  { label: 'Corporate', emoji: '💼' },
  { label: 'Workshops', emoji: '🎨' },
  { label: 'Exhibitions', emoji: '🖼️' },
  { label: 'College Fests', emoji: '🎓' },
  { label: 'Food & Drink', emoji: '🍕' },
];

export interface LiveEvent {
  id: string;
  title: string;
  venue: string;
  city: string;
  date: string;
  time: string;
  category: string;
  description: string;
  isFree: boolean;
  placement: 'standard' | 'hero' | 'spotlight';
  coverImage: string | null;
  views: number;
  ticketTiers: { name: string; price: number; quantity: number; soldCount: number }[];
}

// Format API event to UI event format
const mapEventForUI = (ev: LiveEvent) => {
  const minPrice = ev.isFree ? 0 : Math.min(...(ev.ticketTiers || []).map(t => t.price), 999999);
  const formattedPrice = ev.isFree || minPrice === 0 ? 'FREE' : `₹${minPrice}`;
  
  // Fake some fields for visual completeness
  return {
    ...ev,
    price: formattedPrice,
    image: ev.coverImage || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1200', // Default fallback
    badge: ev.placement === 'hero' ? 'LIVE NOW' : (ev.placement === 'spotlight' ? 'FEATURED' : 'TRENDING'),
    badgeColor: ev.placement === 'hero' ? 'bg-red-500' : (ev.placement === 'spotlight' ? 'bg-purple-600' : 'bg-amber-500'),
    countdown: null,
    distance: '2.5 km', // Placeholder
    going: ev.views + 120, // Proxying 'going' with 'views' for MVP
    dateStr: new Date(ev.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }) + (ev.time ? ` · ${ev.time}` : ''),
  };
};

// ─── FALLBACK MOCK DATA (used when DB is empty) ────────────────────────────────
const MOCK_EVENTS: any[] = [
  {
    id: 'mock-1', title: 'Neon Nights — EDM Festival', venue: 'Marine Drive Grounds', city: 'Kochi',
    date: '2026-04-05', time: '7:00 PM', category: 'Concerts', description: 'Kerala\'s biggest EDM festival featuring top DJs. Neon lights, mega sound, and electrifying energy on the waterfront.',
    isFree: false, placement: 'hero', coverImage: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&q=80&w=1200', views: 4200,
    ticketTiers: [
      { id: 'mt-1a', name: 'General', price: 499, quantity: 500, capacity: 500, soldCount: 320 },
      { id: 'mt-1b', name: 'VIP', price: 1499, quantity: 100, capacity: 100, soldCount: 72 },
    ],
  },
  {
    id: 'mock-2', title: 'Kerala Food Carnival', venue: 'Lulu Convention Centre', city: 'Kochi',
    date: '2026-04-12', time: '11:00 AM', category: 'Food & Drink', description: 'A curated food festival with 50+ stalls featuring Kerala cuisine, live cooking demos, and celebrity chef interactions.',
    isFree: false, placement: 'hero', coverImage: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=1200', views: 3100,
    ticketTiers: [
      { id: 'mt-2a', name: 'Entry', price: 199, quantity: 1000, capacity: 1000, soldCount: 650 },
      { id: 'mt-2b', name: 'Gourmet Pass', price: 799, quantity: 200, capacity: 200, soldCount: 110 },
    ],
  },
  {
    id: 'mock-3', title: 'Startup Pitch Night', venue: 'Technopark Trivandrum', city: 'Trivandrum',
    date: '2026-04-08', time: '6:00 PM', category: 'Corporate', description: 'Watch 10 Kerala startups pitch to top investors. Networking, free food, and inspiration.',
    isFree: true, placement: 'spotlight', coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1200', views: 1800,
    ticketTiers: [
      { id: 'mt-3a', name: 'Free Entry', price: 0, quantity: 300, capacity: 300, soldCount: 190 },
    ],
  },
  {
    id: 'mock-4', title: 'Kathakali Night — Classical Dance', venue: 'Durbar Hall Ground', city: 'Kochi',
    date: '2026-04-15', time: '7:30 PM', category: 'Exhibitions', description: 'Experience the grandeur of Kathakali performed by legendary artists in an open-air, lantern-lit setting.',
    isFree: false, placement: 'spotlight', coverImage: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&q=80&w=1200', views: 2400,
    ticketTiers: [
      { id: 'mt-4a', name: 'Standard', price: 299, quantity: 400, capacity: 400, soldCount: 210 },
      { id: 'mt-4b', name: 'Front Row', price: 999, quantity: 50, capacity: 50, soldCount: 38 },
    ],
  },
  {
    id: 'mock-5', title: 'College Rave — Cusat Fest', venue: 'CUSAT Campus', city: 'Kochi',
    date: '2026-04-20', time: '5:00 PM', category: 'College Fests', description: 'CUSAT\'s annual mega fest with band performances, workshops, and a DJ night. Open to all college students.',
    isFree: false, placement: 'standard', coverImage: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=1200', views: 5300,
    ticketTiers: [
      { id: 'mt-5a', name: 'Day Pass', price: 149, quantity: 2000, capacity: 2000, soldCount: 1200 },
    ],
  },
  {
    id: 'mock-6', title: 'Sunset Yoga & Wellness Retreat', venue: 'Varkala Cliffs', city: 'Trivandrum',
    date: '2026-04-18', time: '5:30 PM', category: 'Workshops', description: 'A sunset yoga session on Varkala cliffs followed by a guided meditation and herbal tea circle.',
    isFree: true, placement: 'standard', coverImage: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=1200', views: 900,
    ticketTiers: [
      { id: 'mt-6a', name: 'Free RSVP', price: 0, quantity: 80, capacity: 80, soldCount: 55 },
    ],
  },
  {
    id: 'mock-7', title: 'Grand Wedding Expo 2026', venue: 'Le Meridien Convention Centre', city: 'Kochi',
    date: '2026-04-25', time: '10:00 AM', category: 'Weddings', description: 'Kerala\'s largest wedding expo with 100+ vendors showcasing decor, photography, catering, and bridal wear.',
    isFree: false, placement: 'standard', coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200', views: 3800,
    ticketTiers: [
      { id: 'mt-7a', name: 'Visitor Pass', price: 99, quantity: 5000, capacity: 5000, soldCount: 2100 },
      { id: 'mt-7b', name: 'Couple Pass', price: 149, quantity: 1000, capacity: 1000, soldCount: 420 },
    ],
  },
  {
    id: 'mock-8', title: 'Beach Party — Full Moon Night', venue: 'Cherai Beach', city: 'Kochi',
    date: '2026-04-10', time: '8:00 PM', category: 'Parties', description: 'Full moon beach party with bonfires, live acoustic band, and glow-in-the-dark games. Limited spots.',
    isFree: false, placement: 'hero', coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1200', views: 6100,
    ticketTiers: [
      { id: 'mt-8a', name: 'Entry', price: 399, quantity: 300, capacity: 300, soldCount: 240 },
      { id: 'mt-8b', name: 'Premium', price: 999, quantity: 50, capacity: 50, soldCount: 42 },
    ],
  },
];

// ─── COMPONENTS ────────────────────────────────────────────────────────────────

interface LiveEventsPageProps {
  setPage?: (page: Page) => void;
}

// Mock "Stories from This Event" gallery data
const EVENT_GALLERY: Record<string, { id: string; image: string; author: string; isVideo?: boolean }[]> = {
  'mock-1': [
    { id: 'g1', image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&q=80&w=300', author: 'Priya K.' },
    { id: 'g2', image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&q=80&w=300', author: 'Rahul S.', isVideo: true },
    { id: 'g3', image: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&q=80&w=300', author: 'DJ AK' },
    { id: 'g4', image: 'https://images.unsplash.com/photo-1571266028243-e4733b0f0bb0?auto=format&fit=crop&q=80&w=300', author: 'Lens Studio' },
    { id: 'g5', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=300', author: 'Anjali M.' },
  ],
  'mock-2': [
    { id: 'g6', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=300', author: 'Food Tales' },
    { id: 'g7', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=300', author: 'Chef Kerala', isVideo: true },
    { id: 'g8', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=300', author: 'Vikram P.' },
  ],
  'mock-5': [
    { id: 'g9', image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=300', author: 'Campus Clicks' },
    { id: 'g10', image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=300', author: 'Arjun P.', isVideo: true },
  ],
  'mock-8': [
    { id: 'g11', image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&q=80&w=300', author: 'Anjali K.' },
    { id: 'g12', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=300', author: 'Beach Vibes' },
    { id: 'g13', image: 'https://images.unsplash.com/photo-1520942702018-0862200e6873?auto=format&fit=crop&q=80&w=300', author: 'Neeraj S.', isVideo: true },
    { id: 'g14', image: 'https://images.unsplash.com/photo-1504681869696-d977211a5f4c?auto=format&fit=crop&q=80&w=300', author: 'Luna Studios' },
  ],
};

const LiveEventsPage: React.FC<LiveEventsPageProps> = ({ setPage }) => {
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [heroIdx, setHeroIdx] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const heroTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Booking Flow State
  const [selectedTierId, setSelectedTierId] = useState<string>('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Reset booking state when selected event changes
  useEffect(() => {
    if (selectedEvent) {
      if (selectedEvent.ticketTiers && selectedEvent.ticketTiers.length > 0) {
        setSelectedTierId(selectedEvent.ticketTiers[0].id);
      } else {
        setSelectedTierId('');
      }
      setBookingStatus('idle');
    }
  }, [selectedEvent]);

  const handleBookTicket = async () => {
    if (!selectedEvent || !selectedTierId) return;
    
    setIsBooking(true);
    setBookingStatus('idle');
    
    try {
      const res = await fetch('/api/events/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          ticketTierId: selectedTierId,
          quantity: 1, // Defaulting to 1 for simplicity
        }),
      });

      if (res.ok) {
        setBookingStatus('success');
      } else {
        setBookingStatus('error');
      }
    } catch (error) {
      console.error('Booking failed:', error);
      setBookingStatus('error');
    } finally {
      setIsBooking(false);
    }
  };

  useEffect(() => {
    // TODO: Replace with real API call when backend is ready:
    // fetch('/api/events').then(res => res.json()).then(body => { ... })
    setEvents(MOCK_EVENTS.map(mapEventForUI));
    setIsLoading(false);
  }, []);

  const HERO_EVENTS = events.filter(e => e.placement === 'hero');
  const SPOTLIGHT_EVENTS = events.filter(e => e.placement === 'spotlight');
  const TRENDING_EVENTS = events.filter(e => e.placement === 'standard');

  // Auto-advance hero
  useEffect(() => {
    if (HERO_EVENTS.length === 0) return;
    heroTimerRef.current = setInterval(() => {
      setHeroIdx(prev => (prev + 1) % HERO_EVENTS.length);
    }, 5000);
    return () => { if (heroTimerRef.current) clearInterval(heroTimerRef.current); };
  }, [HERO_EVENTS.length]);

  const heroEvent = HERO_EVENTS[heroIdx];

  const goHero = (dir: number) => {
    if (heroTimerRef.current) clearInterval(heroTimerRef.current);
    if (HERO_EVENTS.length === 0) return;
    setHeroIdx(prev => (prev + dir + HERO_EVENTS.length) % HERO_EVENTS.length);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500 pb-20 md:pb-0">
        <Loader2 className="animate-spin text-pink-600 mb-4" size={40} />
        <p className="font-medium">Discovering events near you...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-0">

      {/* ═══════ HERO CAROUSEL ═══════ */}
      {/* ═══════ HERO CAROUSEL (Light Mode Style) ═══════ */}
      {HERO_EVENTS.length > 0 && heroEvent && (
        <div className="relative w-full max-w-6xl mx-auto px-4 md:px-8 pt-6 pb-8">
          <div className="relative bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-slate-100 overflow-hidden flex flex-col md:flex-row p-2 md:p-3 min-h-[460px] md:min-h-[400px]">
            
            {/* Background Image Carousel (Left side on desktop) */}
            <div className="relative w-full md:w-[55%] h-64 md:h-auto rounded-[1.5rem] overflow-hidden shrink-0">
              {HERO_EVENTS.map((ev, idx) => (
                <div key={ev.id} className={`absolute inset-0 transition-opacity duration-700 ${idx === heroIdx ? 'opacity-100' : 'opacity-0'}`}>
                  <img src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  
                  {/* Badge & Distance (Overlay on image) */}
                  <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                    <span className={`${ev.badgeColor} text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full shadow-md`}>
                      {ev.badge}
                    </span>
                    <span className="bg-white/90 backdrop-blur-md text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <Navigation size={12} className="text-pink-600"/> {ev.distance}
                    </span>
                  </div>
                </div>
              ))}
              
              {/* Carousel Indicators (Overlay on image) */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 z-20">
                {HERO_EVENTS.map((_, idx) => (
                  <div key={idx} onClick={() => { if(heroTimerRef.current) clearInterval(heroTimerRef.current); setHeroIdx(idx); }} className={`h-1.5 rounded-full cursor-pointer transition-all ${idx === heroIdx ? 'w-6 bg-white' : 'w-2 bg-white/50'}`} />
                ))}
              </div>
            </div>

            {/* Content Area (Right side on desktop, Bottom on mobile) */}
            <div className="relative flex-1 p-5 md:p-8 flex flex-col justify-center bg-white">
              {heroEvent.countdown && (
                <div className="text-amber-600 font-semibold text-xs uppercase tracking-wider flex items-center gap-1 mb-3">
                  <Clock size={14} /> {heroEvent.countdown}
                </div>
              )}
              
              <h1 className="text-3xl md:text-5xl font-display font-black text-slate-900 leading-[1.1] mb-4">
                {heroEvent.title}
              </h1>

              <div className="flex flex-col gap-2.5 text-slate-600 font-medium text-sm md:text-base mb-8">
                <span className="flex items-center gap-2"><MapPin size={18} className="text-slate-400 shrink-0" /> {heroEvent.venue}, {heroEvent.city}</span>
                <span className="flex items-center gap-2"><Calendar size={18} className="text-slate-400 shrink-0" /> {heroEvent.dateStr}</span>
                {heroEvent.going && (
                  <span className="flex items-center gap-2"><Users size={18} className="text-indigo-400 shrink-0" /> <strong className="text-slate-900">{heroEvent.going}</strong> people going</span>
                )}
              </div>

              {/* CTA Row */}
              <div className="flex items-center gap-3 mt-auto md:mt-0">
                <button
                  onClick={() => setSelectedEvent(heroEvent)}
                  className="flex-1 md:flex-none group flex justify-center items-center gap-2 bg-slate-900 text-white px-6 md:px-8 py-3.5 rounded-xl font-bold text-sm md:text-base hover:bg-slate-800 transition-all shadow-md active:scale-95"
                >
                  <Ticket size={18} className="text-pink-400" />
                  {heroEvent.price === 'FREE' ? 'RSVP for Free' : `Book · ${heroEvent.price}`}
                  <ArrowUpRight size={16} className="opacity-50 group-hover:opacity-100 transition-opacity hidden md:block" />
                </button>
                <button 
                  onClick={() => setSelectedEvent(heroEvent)}
                  className="w-12 h-12 md:w-auto md:h-auto md:px-6 md:py-3.5 flex items-center justify-center shrink-0 bg-pink-50 text-pink-600 rounded-xl font-bold text-sm hover:bg-pink-100 transition-colors"
                >
                  <span className="hidden md:inline">View Details</span>
                  <ChevronRight size={20} className="md:hidden" />
                </button>
              </div>
            </div>
            
            {/* Desktop Nav Arrows (Outside card slightly) */}
            <button onClick={() => goHero(-1)} className="absolute -left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white border border-slate-200 shadow-lg rounded-full flex items-center justify-center text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-all hidden md:flex">
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => goHero(1)} className="absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white border border-slate-200 shadow-lg rounded-full flex items-center justify-center text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-all hidden md:flex">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* ═══════ CTA FILTER LAYER ═══════ */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-3 flex gap-2 overflow-x-auto no-scrollbar">
          {[
            { label: 'Happening Now', icon: <Flame size={14} />, color: 'text-red-600 bg-red-50 border-red-100 hover:bg-red-100' },
            { label: 'Near Me', icon: <Navigation size={14} />, color: 'text-blue-600 bg-blue-50 border-blue-100 hover:bg-blue-100' },
            { label: 'This Weekend', icon: <PartyPopper size={14} />, color: 'text-amber-600 bg-amber-50 border-amber-100 hover:bg-amber-100' },
            { label: 'Free Events', icon: <BadgeDollarSign size={14} />, color: 'text-emerald-600 bg-emerald-50 border-emerald-100 hover:bg-emerald-100' },
            { label: 'Premium', icon: <Crown size={14} />, color: 'text-purple-600 bg-purple-50 border-purple-100 hover:bg-purple-100' },
          ].map(cta => (
            <button key={cta.label} className={`flex items-center gap-1.5 px-4 py-2 rounded-full border text-sm font-semibold whitespace-nowrap transition-colors ${cta.color}`}>
              {cta.icon} {cta.label}
            </button>
          ))}
        </div>
      </div>

      {/* ═══════ IN THE SPOTLIGHT (Featured) ═══════ */}
      {SPOTLIGHT_EVENTS.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 md:px-8 py-10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-display font-bold text-slate-900">In the Spotlight</h2>
            <button className="text-pink-600 text-sm font-semibold flex items-center gap-1 hover:underline">View All <ChevronRight size={16} /></button>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {SPOTLIGHT_EVENTS.map(ev => (
              <div key={ev.id} onClick={() => setSelectedEvent(ev)} className="min-w-[280px] max-w-[320px] bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden cursor-pointer hover:border-pink-200 hover:shadow-md hover:-translate-y-1 transition-all group flex-shrink-0">
                <div className="relative h-40">
                  <img src={ev.image} alt={ev.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute top-3 left-3 bg-pink-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">{ev.badge}</span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-slate-900 mb-1 truncate">{ev.title}</h3>
                  <p className="text-slate-500 text-sm mb-2 flex items-center gap-1"><MapPin size={12} /> {ev.venue}, {ev.city}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-xs">{ev.dateStr}</span>
                    <span className="text-pink-600 font-bold text-sm">{ev.price}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ═══════ TRENDING IN YOUR CITY ═══════ */}
      {TRENDING_EVENTS.length > 0 && (
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-10 border-t border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-display font-bold text-slate-900">
            Trending in <span className="text-pink-600">Kochi</span>
          </h2>
          <button className="text-pink-600 text-sm font-semibold flex items-center gap-1 hover:underline">View All <ChevronRight size={16} /></button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRENDING_EVENTS.map(ev => (
            <div key={ev.id} onClick={() => setSelectedEvent(ev)} className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden cursor-pointer hover:border-pink-200 hover:shadow-md hover:-translate-y-1 transition-all group">
              <div className="relative h-36">
                <img src={ev.image} alt={ev.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm text-white/90 text-xs px-2 py-1 rounded-md flex items-center gap-1">
                  <Users size={10} /> {ev.going}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-slate-900 text-sm mb-1 truncate">{ev.title}</h3>
                <p className="text-slate-500 text-xs mb-2 truncate">{ev.venue}, {ev.city}</p>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-[11px] truncate">{ev.dateStr}</span>
                  <span className="text-emerald-600 font-bold text-sm ml-2 shrink-0">{ev.price}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* ═══════ EXPLORE BY CATEGORY ═══════ */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-10 border-t border-slate-200">
        <h2 className="text-2xl font-display font-bold text-slate-900 mb-6">Explore by Category</h2>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
          {CATEGORIES.map(cat => (
            <button key={cat.label} className="flex flex-col items-center gap-2 min-w-[90px] p-4 bg-white border border-slate-200 shadow-sm rounded-2xl hover:border-pink-300 hover:shadow-md transition-all group">
              <span className="text-3xl group-hover:scale-110 transition-transform">{cat.emoji}</span>
              <span className="text-slate-600 text-xs font-semibold whitespace-nowrap">{cat.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ═══════ EVENT DETAIL OVERLAY (Bottom Sheet) ═══════ */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedEvent(null)} />
          <div className="relative w-full max-w-3xl bg-white rounded-t-[2rem] max-h-[85vh] overflow-y-auto animate-slideUp">
            {/* Close */}
            <button onClick={() => setSelectedEvent(null)} className="absolute top-4 right-4 z-10 p-2 bg-black/40 backdrop-blur-sm rounded-full text-white/90 hover:bg-black/60 transition-colors">
              <X size={20} />
            </button>

            {/* Event Image */}
            <div className="relative h-56 md:h-72">
              <img src={selectedEvent.image} alt={selectedEvent.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
            </div>

            {/* Event Details */}
            <div className="p-6 md:p-8 -mt-12 relative">
              <h2 className="text-3xl font-display font-bold text-slate-900 mb-2">{selectedEvent.title}</h2>
              <div className="flex flex-wrap items-center gap-4 text-slate-500 text-sm mb-6">
                <span className="flex items-center gap-1"><MapPin size={14} /> {selectedEvent.venue}, {selectedEvent.city}</span>
                <span className="flex items-center gap-1"><Calendar size={14} /> {selectedEvent.dateStr}</span>
                {selectedEvent.going && <span className="flex items-center gap-1"><Users size={14} /> {selectedEvent.going} going</span>}
              </div>

              <p className="text-slate-600 leading-relaxed mb-8">
                {selectedEvent.description || "An immersive experience curated exclusively for you. Join hundreds of attendees for a night of unforgettable memories. Expect world-class production, premium ambience, and a vibrant community."}
              </p>

              {/* Quick Actions */}
              <div className="flex gap-3 mb-8">
                <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-700 text-sm hover:bg-slate-200 transition-colors"><Heart size={16} /> Save</button>
                <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-700 text-sm hover:bg-slate-200 transition-colors"><Share2 size={16} /> Share</button>
                <button 
                  onClick={() => setPage?.(Page.Inspiration)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-pink-50 border border-pink-200 rounded-xl text-pink-600 text-sm font-semibold hover:bg-pink-100 transition-colors"
                >
                  <Camera size={16} /> See Posts
                </button>
              </div>

              {/* 🎫 Stories from This Event (The Zelybra Loop) */}
              {EVENT_GALLERY[selectedEvent.id] && EVENT_GALLERY[selectedEvent.id].length > 0 && (
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Camera size={15} className="text-pink-600" /> Stories from This Event
                    </h3>
                    <button 
                      onClick={() => setPage?.(Page.Inspiration)}
                      className="text-pink-600 text-xs font-semibold flex items-center gap-1 hover:underline"
                    >
                      View All <ChevronRight size={14} />
                    </button>
                  </div>
                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                    {EVENT_GALLERY[selectedEvent.id].map(item => (
                      <div key={item.id} className="relative w-24 h-32 flex-shrink-0 rounded-xl overflow-hidden group cursor-pointer">
                        <img src={item.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        {item.isVideo && (
                          <div className="absolute top-2 right-2 bg-white/90 rounded-full p-1">
                            <Play size={10} className="text-pink-600 fill-pink-600" />
                          </div>
                        )}
                        <div className="absolute bottom-2 left-2 right-2">
                          <p className="text-[9px] font-bold text-white truncate">{item.author}</p>
                        </div>
                      </div>
                    ))}
                    {/* Upload CTA */}
                    <button 
                      onClick={() => setPage?.(Page.Inspiration)}
                      className="relative w-24 h-32 flex-shrink-0 rounded-xl overflow-hidden border-2 border-dashed border-pink-300 bg-pink-50/50 flex flex-col items-center justify-center gap-1.5 hover:bg-pink-100/50 transition-colors cursor-pointer"
                    >
                      <Camera size={18} className="text-pink-400" />
                      <span className="text-[10px] font-bold text-pink-500">Add Yours</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Sticky Bottom CTA */}
              <div className="sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-200 -mx-6 md:-mx-8 px-6 md:px-8 py-4 flex flex-col gap-4">
                
                {/* Ticket Tiers Selection */}
                {selectedEvent.ticketTiers && selectedEvent.ticketTiers.length > 0 && bookingStatus !== 'success' && (
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {selectedEvent.ticketTiers.map((tier: any) => (
                      <button 
                        key={tier.id}
                        onClick={() => setSelectedTierId(tier.id)}
                        className={`flex-shrink-0 px-4 py-2 border rounded-xl text-sm transition-all text-left min-w-[120px] ${selectedTierId === tier.id ? 'border-pink-600 bg-pink-50 ring-1 ring-pink-600' : 'border-slate-200 hover:border-pink-300'}`}
                      >
                        <div className="font-semibold text-slate-800">{tier.name}</div>
                        <div className="text-pink-600 font-bold mt-0.5">₹{tier.price}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{tier.capacity - tier.soldCount} left</div>
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-slate-500 text-xs">
                       {bookingStatus === 'success' ? 'Total Paid' : 'Starting from'}
                    </div>
                    <div className="text-2xl font-bold text-slate-900">
                      {bookingStatus === 'success' 
                         ? `₹${selectedEvent.ticketTiers?.find((t:any) => t.id === selectedTierId)?.price || 0}`
                         : selectedEvent.price}
                    </div>
                  </div>
                  
                  {bookingStatus === 'success' ? (
                    <div className="bg-emerald-100 text-emerald-700 px-6 py-3.5 rounded-xl font-bold text-base flex items-center gap-2">
                      <span className="w-5 h-5 bg-emerald-500 rounded-full text-white flex items-center justify-center text-xs">✓</span> Booked
                    </div>
                  ) : (
                    <button 
                      onClick={handleBookTicket}
                      disabled={isBooking || !selectedTierId}
                      className="bg-pink-600 text-white px-8 py-3.5 rounded-xl font-bold text-base hover:bg-pink-700 transition-colors shadow-lg shadow-pink-600/20 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isBooking ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Ticket size={18} />
                      )}
                      {isBooking ? 'Processing...' : (selectedEvent.price === 'FREE' ? 'RSVP Now' : 'Book Tickets')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Utility Styles */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .animate-slideUp { animation: slideUp 0.4s ease-out; }
      `}</style>
    </div>
  );
};

export default LiveEventsPage;
