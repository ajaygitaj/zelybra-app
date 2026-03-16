
import React, { useState, useMemo } from 'react';
import { User, PlanningTask, Vendor } from '../types';
import { PLANNING_TASKS, MOCK_VENDORS } from '../constants';
import { 
  CheckCircle, Clock, Zap, ArrowRight, ShieldCheck, 
  Target, AlertCircle, Sparkles, MapPin, Users, IndianRupee,
  Star, Heart, ChevronRight, Share2, MessageCircle
} from 'lucide-react';

interface PlanningDashboardProps {
  user: User | null;
  onVendorSelect: (id: string) => void;
}

const PlanningDashboard: React.FC<PlanningDashboardProps> = ({ user, onVendorSelect }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = (user as any)?.onboardingData as Record<string, string> | undefined;
  
  // Dynamically filter or generate tasks based on user inputs
  // For this prototype, we'll use the existing tasks but filter by city/relevance if possible
  const [tasks, setTasks] = useState<PlanningTask[]>(() => {
    if (!data) return [];
    // Only return tasks that are relevant to the user's specific stage
    return PLANNING_TASKS.filter(t => {
      if (data.stage === 'Last minute') return t.priority === 'high';
      return true;
    });
  });

  const stats = useMemo(() => {
    const completed = tasks.filter(t => t.status === 'done').length;
    const total = tasks.length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, progress };
  }, [tasks]);

  const nextBestActions = tasks.filter(t => t.status === 'todo');

  const getRecs = (): Vendor[] => {
    if (!data) return [];
    // Filter MOCK_VENDORS by the user's city
    return MOCK_VENDORS.filter(v => v.city === data.city).slice(0, 3);
  };

  const budgetSplits = useMemo(() => {
    if (!data) return [];
    // Logic to adjust estimates based on user's budget range
    const budgetValue = data.budget.includes('40L+') ? '40L' : data.budget.split('–')[1] || '20L';
    return [
      { label: 'Venue & Food', percent: 45, color: 'bg-violet-600', est: `₹${(parseInt(budgetValue) * 0.45).toFixed(1)}L` },
      { label: 'Decor', percent: 25, color: 'bg-indigo-600', est: `₹${(parseInt(budgetValue) * 0.25).toFixed(1)}L` },
      { label: 'Photography', percent: 15, color: 'bg-teal-600', est: `₹${(parseInt(budgetValue) * 0.15).toFixed(1)}L` },
      { label: 'Makeup/Attire', percent: 15, color: 'bg-amber-600', est: `₹${(parseInt(budgetValue) * 0.15).toFixed(1)}L` }
    ];
  }, [data]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-20 font-inter space-y-24">
      <div className="space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-violet-600 mb-4 bg-violet-50 px-4 py-1.5 rounded-full">
              <Sparkles size={14} className="fill-violet-600" /> Building a {data?.style || 'Modern'} Wedding in {data?.city || 'Mumbai'}
            </div>
            <h1 className="text-4xl md:text-7xl font-bold text-slate-900 serif leading-tight">Your Wedding Plan <br /><span className="italic font-light text-slate-400">Is Ready.</span></h1>
          </div>
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl flex items-center gap-6 group hover:border-violet-200 transition-all cursor-pointer">
            <div className="relative">
               <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white"><ShieldCheck size={28} /></div>
               <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Plan Integrity</div>
              <div className="text-2xl font-black text-slate-900">98.4% <span className="text-xs text-slate-400 font-bold">Match</span></div>
            </div>
          </div>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: <MapPin size={20} />, label: "Location", value: data?.city || "Mumbai" },
            { icon: <Users size={20} />, label: "Guests", value: data?.guestCount || "100-250" },
            { icon: <IndianRupee size={20} />, label: "Budget", value: data?.budget || "₹20-40L" },
            { icon: <Clock size={20} />, label: "Status", value: data?.stage || "Just engaged" }
          ].map((item, i) => (
            <div key={i} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full -mr-12 -mt-12 transition-all group-hover:bg-violet-50" />
              <div className="relative z-10">
                <div className="p-3 bg-slate-50 text-slate-400 rounded-2xl w-fit mb-6 group-hover:bg-violet-100 group-hover:text-violet-600 transition-all">{item.icon}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{item.label}</div>
                <div className="text-xl font-bold text-slate-900">{item.value}</div>
              </div>
            </div>
          ))}
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8 space-y-20">
          <div>
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-bold text-slate-900 serif">Top Picks for You in {data?.city}</h2>
              <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-violet-600 hover:gap-3 transition-all">View More Matches <ChevronRight size={14} /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {getRecs().length > 0 ? getRecs().map(v => (
                <div 
                  key={v.id} 
                  onClick={() => onVendorSelect(v.id)}
                  className="bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 hover:border-violet-200 transition-all group cursor-pointer shadow-sm hover:shadow-2xl"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img src={v.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={v.name} />
                  </div>
                  <div className="p-8">
                    <h3 className="font-bold text-slate-900 group-hover:text-violet-600 transition-colors mb-3 text-lg leading-tight truncate">{v.name}</h3>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{v.category}</span>
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-bold text-slate-900">{v.rating}</span>
                      </div>
                    </div>
                    <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                       <span className="text-sm font-black text-slate-900">{v.price.split(' per')[0]}</span>
                       <button className="p-3 bg-slate-50 rounded-xl text-slate-400 group-hover:bg-violet-600 group-hover:text-white transition-all"><ChevronRight size={16} /></button>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="col-span-full py-12 text-center bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200">
                  <p className="text-slate-400 text-sm font-medium">Scanning {data?.city} for elite {data?.style} partners...</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-10">
            <div className="flex items-center gap-4">
               <h2 className="text-3xl font-bold text-slate-900 serif">Your Next Decisions</h2>
               <div className="h-px flex-grow bg-slate-100" />
            </div>
            <div className="space-y-6">
              {nextBestActions.length > 0 ? nextBestActions.map(task => (
                <div key={task.id} className="p-10 bg-white rounded-[3.5rem] border border-slate-100 flex flex-col md:flex-row items-center justify-between group hover:border-violet-200 hover:shadow-2xl transition-all gap-8">
                  <div className="flex items-center gap-8 text-center md:text-left">
                    <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-400 group-hover:bg-violet-600 group-hover:text-white transition-all shadow-sm">
                      <Clock size={32} />
                    </div>
                    <div>
                      <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 mb-2">
                        <h4 className="text-2xl font-bold text-slate-900">{task.title}</h4>
                        {task.priority === 'high' && <span className="bg-red-50 text-red-600 text-[9px] font-black uppercase px-3 py-1 rounded-full border border-red-100">Critical Priority</span>}
                      </div>
                      <p className="text-sm text-slate-500 font-light leading-relaxed max-w-md">{task.description}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => task.recommendedVendorIds && onVendorSelect(task.recommendedVendorIds[0])}
                    className="flex items-center gap-4 bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95 group-hover:bg-violet-600"
                  >
                    Shortlist Experts <ArrowRight size={18} />
                  </button>
                </div>
              )) : (
                <div className="p-12 text-center bg-green-50 rounded-[3.5rem] border border-green-100">
                  <CheckCircle className="text-green-500 mx-auto mb-4" size={40} />
                  <p className="text-green-800 font-bold">You're all caught up! New tasks will appear as you progress.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-12">
          <div className="bg-slate-900 rounded-[3.5rem] p-12 text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-48 h-48 bg-violet-600/30 rounded-full blur-[60px] -mr-24 -mt-24" />
            <div className="relative z-10">
              <h3 className="text-xl font-bold serif mb-10">Planning Pace</h3>
              <div className="flex items-end justify-between mb-4">
                <div className="text-6xl font-black">{stats.progress}%</div>
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 text-right">
                  {stats.completed}/{stats.total} Tasks <br /> Confirmed
                </div>
              </div>
              <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-violet-600 transition-all duration-1000" style={{ width: `${stats.progress}%` }} />
              </div>
              <p className="text-[10px] text-white/40 font-medium mt-10 italic leading-relaxed">
                {data?.stage === 'Last minute' 
                  ? "Time is critical. We've prioritized immediate availability partners."
                  : "Excellent start. You have a healthy buffer for vendor selections."}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-[3.5rem] p-12 border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-10">
               <h3 className="text-2xl font-bold text-slate-900 serif">Budget Strategy</h3>
               <button className="p-2 text-slate-400 hover:text-violet-600 transition-colors"><Share2 size={18} /></button>
            </div>
            <div className="space-y-10">
              {budgetSplits.map(s => (
                <div key={s.label}>
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <span className="text-xs font-bold text-slate-700 block mb-0.5">{s.label}</span>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{s.est}</span>
                    </div>
                    <span className="text-[10px] font-black text-slate-400 tracking-widest">{s.percent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-50 rounded-full overflow-hidden">
                    <div className={`${s.color} h-full transition-all duration-1000 shadow-sm`} style={{ width: `${s.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanningDashboard;
