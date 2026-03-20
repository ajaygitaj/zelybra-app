
import React, { useState, useMemo, useEffect } from 'react';
import { User, Vendor, CelebrationType, CELEBRATION_LABELS } from '../types';
import { MOCK_VENDORS } from '../constants';
import { getPlanningProgress, clearPlanningProgress } from '../services/sessionPersistence';
import { Page } from '../types';
import { 
  CheckCircle, Clock, Zap, ArrowRight, ShieldCheck, 
  Target, Sparkles, MapPin, Users, IndianRupee,
  Star, Heart, ChevronRight, Share2, MessageCircle,
  Camera, Ticket, Calendar, Eye, Check, CircleDot,
  TrendingUp, ListChecks, PieChart, ArrowUpRight, ArrowLeft
} from 'lucide-react';

interface PlanningDashboardProps {
  user: User | null;
  onVendorSelect: (id: string) => void;
  setPage?: (page: Page) => void;
}

// Celebration-specific checklist templates
const CELEBRATION_CHECKLISTS: Record<string, { id: string; title: string; category: string; priority: 'high' | 'medium' | 'low' }[]> = {
  default: [
    { id: 'ck1', title: 'Finalize venue', category: 'Venue', priority: 'high' },
    { id: 'ck2', title: 'Book catering', category: 'Food', priority: 'high' },
    { id: 'ck3', title: 'Hire photographer', category: 'Photography', priority: 'medium' },
    { id: 'ck4', title: 'Arrange decorations', category: 'Decor', priority: 'medium' },
    { id: 'ck5', title: 'Send invitations', category: 'Logistics', priority: 'high' },
    { id: 'ck6', title: 'Plan entertainment', category: 'Entertainment', priority: 'low' },
    { id: 'ck7', title: 'Order cake & desserts', category: 'Food', priority: 'medium' },
    { id: 'ck8', title: 'Confirm guest dress code', category: 'Logistics', priority: 'low' },
  ],
  [CelebrationType.Wedding]: [
    { id: 'ck1', title: 'Book wedding venue', category: 'Venue', priority: 'high' },
    { id: 'ck2', title: 'Book mehendi artist', category: 'Beauty', priority: 'high' },
    { id: 'ck3', title: 'Hire photographer & videographer', category: 'Photography', priority: 'high' },
    { id: 'ck4', title: 'Select catering & menu', category: 'Food', priority: 'high' },
    { id: 'ck5', title: 'Book makeup artist', category: 'Beauty', priority: 'medium' },
    { id: 'ck6', title: 'Arrange decor & floral', category: 'Decor', priority: 'medium' },
    { id: 'ck7', title: 'Plan sangeet entertainment', category: 'Entertainment', priority: 'medium' },
    { id: 'ck8', title: 'Design wedding invitations', category: 'Logistics', priority: 'medium' },
    { id: 'ck9', title: 'Arrange accommodation', category: 'Logistics', priority: 'low' },
    { id: 'ck10', title: 'Plan honeymoon trip', category: 'Logistics', priority: 'low' },
  ],
  [CelebrationType.Birthday]: [
    { id: 'ck1', title: 'Book party venue', category: 'Venue', priority: 'high' },
    { id: 'ck2', title: 'Order birthday cake', category: 'Food', priority: 'high' },
    { id: 'ck3', title: 'Plan decorations & theme', category: 'Decor', priority: 'medium' },
    { id: 'ck4', title: 'Arrange entertainment / DJ', category: 'Entertainment', priority: 'medium' },
    { id: 'ck5', title: 'Send invitations', category: 'Logistics', priority: 'high' },
    { id: 'ck6', title: 'Plan games & activities', category: 'Entertainment', priority: 'low' },
    { id: 'ck7', title: 'Organize return gifts', category: 'Logistics', priority: 'low' },
  ],
};

// Timeline milestones generator
const generateTimeline = (eventDate: string, celebrationType?: CelebrationType) => {
  if (!eventDate) return [];
  const dDay = new Date(eventDate);
  const now = new Date();
  const diffDays = Math.ceil((dDay.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  const milestones = [
    { id: 'm1', label: 'Plan Started', daysOut: diffDays, date: now.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }), done: true, icon: '🚀' },
    { id: 'm2', label: 'Venue Booked', daysOut: Math.round(diffDays * 0.8), date: '', done: false, icon: '🏛️' },
    { id: 'm3', label: 'Vendors Locked', daysOut: Math.round(diffDays * 0.6), date: '', done: false, icon: '🤝' },
    { id: 'm4', label: 'Invites Sent', daysOut: Math.round(diffDays * 0.4), date: '', done: false, icon: '💌' },
    { id: 'm5', label: 'Final Checks', daysOut: 7, date: '', done: false, icon: '✅' },
    { id: 'm6', label: celebrationType === CelebrationType.Wedding ? 'Wedding Day!' : 'Celebration Day!', daysOut: 0, date: dDay.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }), done: false, icon: '🎉' },
  ];

  // Calculate dates for each milestone
  milestones.forEach(m => {
    if (!m.date) {
      const mDate = new Date(dDay.getTime() - (m.daysOut * 24 * 60 * 60 * 1000));
      m.date = mDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      m.done = mDate < now;
    }
  });

  return milestones;
};

const STORAGE_KEY = 'zelybra_planning_checklist';

const PlanningDashboard: React.FC<PlanningDashboardProps> = ({ user, onVendorSelect, setPage }) => {
  const sessionData = getPlanningProgress();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userData = (user as any)?.onboardingData as Record<string, string> | undefined;
  
  // Prioritize active session data, fallback to user data, then empty
  const data = sessionData || userData || {};
  
  const celebrationType = data?.celebrationType as CelebrationType | undefined;
  const celebrationLabel = celebrationType ? (CELEBRATION_LABELS[celebrationType] || 'Celebration') : 'Celebration';

  const handleReset = () => {
    if (window.confirm("Are you sure you want to clear your planning progress and start over?")) {
      clearPlanningProgress();
      
      // Clear the local user's onboarding data to reset completely
      if (typeof window !== 'undefined') {
        const storedUser = localStorage.getItem('zelybra_user');
        if (storedUser) {
          try {
            const userObj = JSON.parse(storedUser);
            userObj.onboardingComplete = false;
            userObj.onboardingData = undefined;
            localStorage.setItem('zelybra_user', JSON.stringify(userObj));
          } catch (e) {}
        }
        window.location.hash = '#home';
        window.location.reload();
      }
    }
  };

  // Interactive checklist state (persisted to localStorage)
  const [completedTasks, setCompletedTasks] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completedTasks));
  }, [completedTasks]);

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev =>
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    );
  };

  // Get checklist for this celebration type
  const checklist = useMemo(() => {
    if (celebrationType && CELEBRATION_CHECKLISTS[celebrationType]) {
      return CELEBRATION_CHECKLISTS[celebrationType];
    }
    return CELEBRATION_CHECKLISTS.default;
  }, [celebrationType]);

  // Progress stats
  const stats = useMemo(() => {
    const total = checklist.length;
    const completed = completedTasks.filter(id => checklist.some(c => c.id === id)).length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, progress };
  }, [checklist, completedTasks]);

  // Timeline
  const timeline = useMemo(() => {
    return generateTimeline(data?.eventDate || '', celebrationType);
  }, [data?.eventDate, celebrationType]);

  // Budget data
  const budgetSplits = useMemo(() => {
    if (!data?.budgetRange) return [];
    // Parse budget range to get a numeric value
    const budgetStr = data.budgetRange;
    let budgetMultiplier = 1;
    if (budgetStr.includes('L')) budgetMultiplier = 100000;
    else if (budgetStr.includes('K')) budgetMultiplier = 1000;

    const numMatch = budgetStr.replace(/[₹,]/g, '').match(/\d+/g);
    const budgetMax = numMatch ? parseInt(numMatch[numMatch.length - 1]) * budgetMultiplier : 0;
    
    if (budgetMax === 0) return [];

    if (celebrationType === CelebrationType.Wedding) {
      return [
        { label: 'Venue & Food', percent: 40, color: 'bg-pink-500', est: `₹${((budgetMax * 0.40) / 100000).toFixed(1)}L` },
        { label: 'Decor & Floral', percent: 20, color: 'bg-rose-400', est: `₹${((budgetMax * 0.20) / 100000).toFixed(1)}L` },
        { label: 'Photography', percent: 15, color: 'bg-amber-400', est: `₹${((budgetMax * 0.15) / 100000).toFixed(1)}L` },
        { label: 'Attire & Beauty', percent: 15, color: 'bg-purple-400', est: `₹${((budgetMax * 0.15) / 100000).toFixed(1)}L` },
        { label: 'Entertainment', percent: 10, color: 'bg-blue-400', est: `₹${((budgetMax * 0.10) / 100000).toFixed(1)}L` },
      ];
    }
    return [
      { label: 'Venue', percent: 35, color: 'bg-pink-500', est: `₹${(budgetMax * 0.35 / 1000).toFixed(0)}K` },
      { label: 'Food & Drinks', percent: 30, color: 'bg-rose-400', est: `₹${(budgetMax * 0.30 / 1000).toFixed(0)}K` },
      { label: 'Decor', percent: 15, color: 'bg-amber-400', est: `₹${(budgetMax * 0.15 / 1000).toFixed(0)}K` },
      { label: 'Photography', percent: 12, color: 'bg-purple-400', est: `₹${(budgetMax * 0.12 / 1000).toFixed(0)}K` },
      { label: 'Misc', percent: 8, color: 'bg-blue-400', est: `₹${(budgetMax * 0.08 / 1000).toFixed(0)}K` },
    ];
  }, [data?.budgetRange, celebrationType]);

  // Vendor recommendations
  const vendorRecs = useMemo((): Vendor[] => {
    if (!data?.city) return [];
    return MOCK_VENDORS.filter(v => v.city === data.city).slice(0, 3);
  }, [data?.city]);

  // Days until event
  const daysUntil = useMemo(() => {
    if (!data?.eventDate) return null;
    const diff = Math.ceil((new Date(data.eventDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [data?.eventDate]);

  // SVG Progress Ring
  const ProgressRing = ({ progress }: { progress: number }) => {
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <svg width="140" height="140" viewBox="0 0 140 140" className="transform -rotate-90">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={radius} fill="none"
          stroke="url(#progressGradient)" strokeWidth="10"
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#f43f5e" />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-8 font-sans">
      
      {/* ═══════ BACK BUTTON ═══════ */}
      <div className="mb-2">
        <button 
          onClick={() => {
            if (setPage) setPage(Page.Home);
            else window.history.back();
          }}
          className="flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-stone-900 transition-colors w-fit"
        >
          <ArrowLeft size={16} /> Back to Hub
        </button>
      </div>

      {/* ═══════ HERO HEADER ═══════ */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-pink-600 mb-3 bg-pink-50 border border-pink-100 px-3 py-1.5 rounded-full shadow-sm">
            <Sparkles size={12} className="fill-pink-600" /> Planning Your {celebrationLabel}
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-stone-900 leading-tight">
            Your {celebrationLabel} Plan
          </h1>
          <div className="flex items-center gap-3 mt-2">
            <p className="text-stone-500 text-sm md:text-base font-medium">
              in {data?.city || 'Not Selected'} · {data?.guestRange || 'TBD Guests'}
            </p>
            <button 
              onClick={handleReset}
              className="text-xs font-semibold text-stone-400 hover:text-red-500 underline underline-offset-2 transition-colors ml-2"
            >
              Start Over
            </button>
          </div>
        </div>

        {/* Countdown Badge */}
        {daysUntil !== null && (
          <div className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm flex items-center gap-4 hover:border-pink-200 transition-all">
            <div className="w-14 h-14 bg-pink-50 rounded-xl flex items-center justify-center">
              <Calendar size={24} className="text-pink-600" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-0.5">Days Until Event</div>
              <div className="text-3xl font-black text-stone-900">{daysUntil} <span className="text-sm text-stone-400 font-medium">days</span></div>
            </div>
          </div>
        )}
      </div>

      {/* ═══════ QUICK STATS ═══════ */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {[
          { icon: <MapPin size={18} />, label: 'Location', value: data?.city || 'Not Selected' },
          { icon: <Users size={18} />, label: 'Guests', value: data?.guestRange || 'TBD' },
          { icon: <IndianRupee size={18} />, label: 'Budget', value: data?.budgetRange || 'Not Set' },
          { icon: <Clock size={18} />, label: 'Event Date', value: data?.eventDate ? new Date(data.eventDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : 'TBD' },
        ].map((item, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm group hover:border-pink-200 transition-all">
            <div className="p-2.5 bg-stone-50 text-stone-400 rounded-xl w-fit mb-3 group-hover:bg-pink-50 group-hover:text-pink-600 transition-all">{item.icon}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-0.5">{item.label}</div>
            <div className="text-base font-bold text-stone-900">{item.value}</div>
          </div>
        ))}
      </section>

      {/* ═══════ MAIN GRID ═══════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ─── LEFT COLUMN (8/12) ─── */}
        <div className="lg:col-span-8 space-y-6">

          {/* ──── CURATED PACKAGES BANNER ──── */}
          <div className="bg-gradient-to-r from-pink-600 to-rose-500 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 group hover:shadow-xl transition-all">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[60px] -mr-20 -mt-20 pointer-events-none" />
            <div className="relative z-10 w-full md:w-auto flex-1">
              <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] bg-white/20 px-3 py-1.5 rounded-full mb-3">
                <Sparkles size={12} className="text-white" /> Smart Packages
              </div>
              <h2 className="text-xl md:text-2xl font-bold mb-2">Curated for your {celebrationLabel.toLowerCase()}</h2>
              <p className="text-pink-100 text-sm max-w-md">Save time and money with our premium, end-to-end customizable packages. Perfect for {data?.guestRange || 'your'} guests in {data?.city || 'your city'}.</p>
            </div>
            <button 
              onClick={() => setPage?.(Page.Packages)}
              className="relative z-10 w-full md:w-auto shrink-0 bg-white text-pink-600 px-6 py-3 md:px-8 md:py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-pink-50 hover:-translate-y-1 transition-all shadow-sm"
            >
              View Packages <ArrowRight size={16} />
            </button>
          </div>

          {/* ──── PLANNING TIMELINE ──── */}
          {timeline.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                  <TrendingUp size={18} className="text-pink-600" /> Your Planning Timeline
                </h2>
              </div>
              <div className="relative overflow-x-auto no-scrollbar pb-2">
                <div className="flex items-start gap-0 min-w-max">
                  {timeline.map((m, i) => (
                    <div key={m.id} className="flex items-start">
                      <div className="flex flex-col items-center w-28">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all ${
                          m.done 
                            ? 'bg-pink-600 border-pink-600 text-white' 
                            : 'bg-white border-stone-200 text-stone-400 hover:border-pink-300'
                        }`}>
                          {m.done ? <Check size={16} /> : <span className="text-sm">{m.icon}</span>}
                        </div>
                        <div className="mt-2 text-center">
                          <p className={`text-xs font-semibold ${m.done ? 'text-pink-600' : 'text-stone-700'}`}>{m.label}</p>
                          <p className="text-[10px] text-stone-400 mt-0.5">{m.date}</p>
                        </div>
                      </div>
                      {i < timeline.length - 1 && (
                        <div className={`w-8 h-0.5 mt-5 flex-shrink-0 ${m.done ? 'bg-pink-600' : 'bg-stone-200'}`} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ──── INTERACTIVE CHECKLIST ──── */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <ListChecks size={18} className="text-pink-600" /> Your Checklist
              </h2>
              <span className="text-xs font-bold text-pink-600 bg-pink-50 px-3 py-1 rounded-full">
                {stats.completed}/{stats.total} Done
              </span>
            </div>
            <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden mb-5">
              <div className="h-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full transition-all duration-700" style={{ width: `${stats.progress}%` }} />
            </div>
            <div className="space-y-2">
              {checklist.map(task => {
                const isDone = completedTasks.includes(task.id);
                return (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all group text-left ${
                      isDone
                        ? 'bg-stone-50 border-stone-100'
                        : 'bg-white border-stone-100 hover:border-pink-200 hover:bg-pink-50/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                        isDone ? 'bg-emerald-500 border-emerald-500' : 'border-stone-300 group-hover:border-pink-400'
                      }`}>
                        {isDone && <Check size={10} className="text-white" />}
                      </div>
                      <span className={`text-sm font-medium ${isDone ? 'text-stone-400 line-through' : 'text-stone-700'}`}>{task.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        task.priority === 'high' ? 'text-red-600 bg-red-50' :
                        task.priority === 'medium' ? 'text-amber-600 bg-amber-50' :
                        'text-stone-400 bg-stone-50'
                      }`}>{task.priority}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ──── VENDOR PICKS ──── */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-stone-900">Top Picks in {data?.city}</h2>
              <button onClick={() => setPage?.(Page.Vendors)} className="flex items-center gap-1 text-xs font-bold text-pink-600 hover:underline">
                View All <ChevronRight size={14} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {vendorRecs.length > 0 ? vendorRecs.map(v => (
                <div 
                  key={v.id} 
                  onClick={() => onVendorSelect(v.id)}
                  className="bg-stone-50 rounded-xl overflow-hidden border border-stone-100 hover:border-pink-200 transition-all group cursor-pointer hover:shadow-md"
                >
                  <div className="relative h-32 overflow-hidden">
                    <img src={v.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={v.name} />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-stone-900 text-sm mb-1 truncate group-hover:text-pink-600 transition-colors">{v.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">{v.category}</span>
                      <div className="flex items-center gap-1">
                        <Star size={10} className="text-amber-400 fill-amber-400" />
                        <span className="text-xs font-bold text-stone-700">{v.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="col-span-full py-10 text-center bg-stone-50 rounded-xl border border-dashed border-stone-200">
                  <p className="text-stone-400 text-sm">Searching for vendors in {data?.city}...</p>
                </div>
              )}
            </div>
          </div>

          {/* ──── ZELYBRA LOOP BRIDGE ──── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Get Inspired */}
            <button 
              onClick={() => setPage?.(Page.Inspiration)}
              className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl border border-pink-100 p-5 text-left group hover:shadow-md hover:border-pink-200 transition-all"
            >
              <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-pink-200 transition-colors">
                <Camera size={18} className="text-pink-600" />
              </div>
              <h3 className="font-bold text-stone-900 text-sm mb-1">Get Inspired</h3>
              <p className="text-xs text-stone-500 mb-3">See how others planned their {celebrationLabel.toLowerCase()}</p>
              <span className="flex items-center gap-1 text-xs font-bold text-pink-600 group-hover:gap-2 transition-all">
                Browse Stories <ArrowUpRight size={12} />
              </span>
            </button>

            {/* Live Events */}
            <button 
              onClick={() => setPage?.(Page.LiveEvents)}
              className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl border border-purple-100 p-5 text-left group hover:shadow-md hover:border-purple-200 transition-all"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-purple-200 transition-colors">
                <Ticket size={18} className="text-purple-600" />
              </div>
              <h3 className="font-bold text-stone-900 text-sm mb-1">Events Near You</h3>
              <p className="text-xs text-stone-500 mb-3">Explore exhibitions & shows in {data?.city}</p>
              <span className="flex items-center gap-1 text-xs font-bold text-purple-600 group-hover:gap-2 transition-all">
                Browse Events <ArrowUpRight size={12} />
              </span>
            </button>
          </div>
        </div>

        {/* ─── RIGHT COLUMN (4/12) ─── */}
        <div className="lg:col-span-4 space-y-6">

          {/* ──── PROGRESS RING ──── */}
          <div className="bg-stone-900 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg">
            <div className="absolute top-0 right-0 w-32 h-32 bg-pink-600/20 rounded-full blur-[40px] -mr-16 -mt-16" />
            <div className="relative z-10">
              <h3 className="text-sm font-bold mb-6 flex items-center gap-2">
                <Target size={16} className="text-pink-400" /> Planning Progress
              </h3>
              <div className="flex items-center justify-center mb-4 relative">
                <ProgressRing progress={stats.progress} />
                <div className="absolute inset-0 flex flex-col items-center justify-center transform rotate-0">
                  <span className="text-3xl font-black">{stats.progress}%</span>
                  <span className="text-[10px] text-white/50 font-bold uppercase tracking-wider">Complete</span>
                </div>
              </div>
              <div className="text-center text-[10px] font-medium text-white/40 uppercase tracking-wider">
                {stats.completed} of {stats.total} tasks done
              </div>
              <div className="mt-5 pt-5 border-t border-white/10">
                <p className="text-[11px] text-white/40 italic leading-relaxed">
                  {stats.progress < 30
                    ? "Great start! Let's knock out the high-priority items first."
                    : stats.progress < 70
                    ? "Making solid progress! Keep the momentum going."
                    : "Almost there! Your celebration is coming together beautifully."}
                </p>
              </div>
            </div>
          </div>

          {/* ──── BUDGET TRACKER ──── */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <PieChart size={16} className="text-pink-600" /> Budget Breakdown
              </h3>
              <span className="text-xs font-bold text-stone-400">{data?.budgetRange}</span>
            </div>

            {/* Visual budget donut (simplified horizontal bar) */}
            <div className="flex h-3 rounded-full overflow-hidden mb-6 gap-0.5">
              {budgetSplits.map(s => (
                <div key={s.label} className={`${s.color} transition-all duration-700`} style={{ width: `${s.percent}%` }} />
              ))}
            </div>

            <div className="space-y-4">
              {budgetSplits.map(s => (
                <div key={s.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                    <span className="text-xs font-medium text-stone-600">{s.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-stone-400">{s.percent}%</span>
                    <span className="text-xs font-bold text-stone-800 w-16 text-right">{s.est}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ──── AI TIP ──── */}
          <div className="bg-gradient-to-br from-pink-50 to-white rounded-2xl border border-pink-100 p-5 relative">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-pink-100 rounded-lg">
                <Sparkles size={14} className="text-pink-600" />
              </div>
              <span className="text-xs font-bold text-pink-700">Zelybra AI Tip</span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed italic">
              {celebrationType === CelebrationType.Wedding
                ? "\"Book your photographer 6-8 months in advance — the best ones get booked fast for popular wedding dates!\""
                : celebrationType === CelebrationType.Birthday
                ? "\"For birthday parties, finalize the theme first — it makes venue, decor, and cake decisions 3x easier!\""
                : "\"Start with the venue and date — everything else falls into place once those two are locked in.\""}
            </p>
          </div>
        </div>
      </div>

      {/* Utility Styles */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default PlanningDashboard;
