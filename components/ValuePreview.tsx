
import React from 'react';
import { OnboardingData, BudgetSplit } from '../types';
import { Target, Zap, Clock, ArrowRight, ShieldCheck, Sparkles, ChevronRight, Lock } from 'lucide-react';

interface ValuePreviewProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: Partial<OnboardingData> & Record<string, any>;
  onConfirm: () => void;
  onExplore: () => void;
}

const ValuePreview: React.FC<ValuePreviewProps> = ({ data, onConfirm, onExplore }) => {
  const city = data.city || 'Delhi NCR';
  const guestCount = data.guestCount || '150-300';
  const budgetStr = data.budget || '₹25L - ₹50L';
  
  const highVal = parseInt(budgetStr.split(' - ')[1]?.replace('₹', '').replace('L', '') || '50');
  const totalBudget = highVal * 100000;

  const splits: BudgetSplit[] = [
    { category: 'Venue & Food', percentage: 45, estimatedAmount: totalBudget * 0.45 },
    { category: 'Photography', percentage: 15, estimatedAmount: totalBudget * 0.15 },
    { category: 'Decor', percentage: 25, estimatedAmount: totalBudget * 0.25 },
    { category: 'Makeup & Attire', percentage: 15, estimatedAmount: totalBudget * 0.15 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-inter">
      {/* Dynamic Progress Header */}
      <div className="bg-white border-b border-slate-100 py-4 px-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center text-violet-600">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Intelligence Report</div>
              <div className="text-sm font-bold text-slate-900">Your {city} Wedding Strategy</div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:block text-right">
              <div className="text-[10px] font-black uppercase tracking-widest text-violet-600">Plan Readiness</div>
              <div className="text-sm font-bold text-slate-900">75% Complete</div>
            </div>
            <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-violet-600 w-3/4 animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow flex items-center justify-center py-12 px-6">
        <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Intelligence Panel */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-[3.5rem] p-10 md:p-16 shadow-2xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-violet-50/50 rounded-full blur-3xl -mr-32 -mt-32" />
              
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 bg-violet-50 text-violet-600 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8">
                  <Target size={14} className="animate-pulse" /> Your Wedding Snapshot
                </div>
                <h2 className="text-4xl md:text-6xl font-bold text-slate-900 serif leading-tight mb-6">
                  Analytics suggest a <br />
                  <span className="text-violet-600 font-light italic">curated premium approach.</span>
                </h2>
                <p className="text-slate-400 text-lg font-light max-w-xl mb-12">
                  We've synthesized data from 1,200+ weddings in <span className="text-slate-900 font-bold">{city}</span> to build this custom roadmap.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  {/* Budget Breakdown Visualization */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Estimated Allocation</h3>
                    <div className="space-y-6">
                      {splits.map(s => (
                        <div key={s.category}>
                          <div className="flex justify-between items-end mb-2">
                            <span className="text-[11px] font-bold text-slate-700">{s.category}</span>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">₹{(s.estimatedAmount / 100000).toFixed(1)}L</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="bg-slate-900 h-full rounded-full transition-all duration-1000 delay-300" 
                              style={{ width: `${s.percentage}%` }} 
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Priority Insight */}
                  <div className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-violet-400 mb-6">
                        <Clock size={16} /> Planning Priority
                      </div>
                      <p className="text-xl font-bold serif leading-snug">
                        Venues in <span className="text-violet-400">{city}</span> are filling fast. Secure your date within <span className="underline decoration-violet-500 underline-offset-4">14 days</span>.
                      </p>
                    </div>
                    <button 
                      onClick={onExplore}
                      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/50 hover:text-white transition-colors mt-8"
                    >
                      Browse {city} Venues <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* EYE-CATCHING MASTER ACTION PANEL */}
          <div className="lg:col-span-4 lg:sticky lg:top-32 space-y-6">
            <div className="bg-white rounded-[3.5rem] border-2 border-violet-100 p-10 shadow-2xl shadow-violet-200/40 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-2 bg-violet-600" />
              
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-violet-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-violet-200 group-hover:scale-110 transition-transform">
                  <Lock size={20} />
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-violet-600">Final Step</div>
                  <div className="text-lg font-bold text-slate-900">Your Full Roadmap</div>
                </div>
              </div>

              <div className="space-y-6 mb-10">
                <p className="text-slate-500 text-sm leading-relaxed">
                  We have pre-configured <span className="font-black text-slate-900 underline decoration-violet-500">42 priority tasks</span> specifically for your budget and timeline.
                </p>
                <div className="space-y-3">
                  {["Budget Safeguards", "Vendor Shortlists", "Legal Checklist"].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 text-xs font-bold text-slate-700">
                      <div className="w-5 h-5 rounded-full bg-green-50 text-green-600 flex items-center justify-center"><Check size={12} /></div>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* THE PRIMARY EYE-CATCHING BUTTON */}
              <button 
                onClick={onConfirm}
                className="w-full relative group"
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-violet-400 rounded-3xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative flex items-center justify-center gap-4 bg-slate-900 text-white py-6 rounded-3xl font-black text-xs uppercase tracking-[0.2em] hover:bg-violet-600 transition-all shadow-2xl active:scale-95">
                  Unlock My Plan <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              <div className="mt-6 flex items-center justify-center gap-2">
                <ShieldCheck size={14} className="text-slate-300" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No Commitment Required</span>
              </div>
            </div>

            {/* Decision Engine Card */}
            <div className="bg-slate-50 rounded-[2.5rem] p-10 border border-slate-100 flex flex-col justify-between h-[200px]">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                  <ShieldCheck size={14} className="text-blue-500" /> Decision Engine
                </div>
                <p className="text-sm font-bold text-slate-700 leading-tight">
                  <span className="text-violet-600">12 Curated Partners</span> in {city} match your specific {budgetStr} criteria.
                </p>
              </div>
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-slate-200 overflow-hidden shadow-sm">
                    <img src={`https://i.pravatar.cc/100?img=${i + 30}`} className="w-full h-full object-cover" alt="User" />
                  </div>
                ))}
                <div className="w-10 h-10 rounded-full border-4 border-white bg-violet-50 flex items-center justify-center text-[10px] font-black text-violet-600 shadow-sm">
                  +8
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Footer */}
      <div className="max-w-7xl mx-auto w-full px-6 pb-12">
        <div className="flex flex-wrap justify-center gap-12 text-slate-300 text-[10px] font-black uppercase tracking-[0.2em] border-t border-slate-100 pt-12">
           <div className="flex items-center gap-3"><ShieldCheck size={16} /> 100% Data Privacy</div>
           <div className="flex items-center gap-3"><Clock size={16} /> Expert Response Guaranteed</div>
           <div className="flex items-center gap-3"><Sparkles size={16} /> AI-Powered Recommendations</div>
        </div>
      </div>
    </div>
  );
};

// Helper component for checklist
// Fix: Made className optional to prevent missing property error when calling <Check size={12} />
const Check = ({ size, className = '' }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="20 6 9 17 4 12"></polyline></svg>
);

export default ValuePreview;
