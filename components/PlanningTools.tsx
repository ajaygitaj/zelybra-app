
import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, Lightbulb, Sparkles } from 'lucide-react';
import { getWeddingPlanningTips } from '../services/gemini';

const PlanningTools: React.FC = () => {
  const [stage, setStage] = useState('Recently Engaged');
  const [tips, setTips] = useState<string>('');
  const [loadingTips, setLoadingTips] = useState(false);

  const stages = ['Recently Engaged', '10-12 Months Out', '6 Months Out', '3 Months Out', '1 Month Out'];

  const checklist = [
    { task: 'Set a wedding budget', completed: true },
    { task: 'Create your guest list', completed: true },
    { task: 'Book your dream venue', completed: false },
    { task: 'Choose your wedding style/theme', completed: false },
    { task: 'Shortlist photographers', completed: false },
  ];

  useEffect(() => {
    fetchTips();
  }, [stage]);

  const fetchTips = async () => {
    setLoadingTips(true);
    const result = await getWeddingPlanningTips(stage);
    setTips(result);
    setLoadingTips(false);
  };

  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-12">
          {/* Left: Progress and Checklist */}
          <div className="flex-1">
            <h2 className="text-4xl font-bold mb-4 serif">Wedding Checklist</h2>
            <p className="text-slate-600 mb-10">Stay on top of your wedding tasks with our interactive planner.</p>
            
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
               <div className="flex justify-between items-center mb-8">
                  <span className="text-slate-400 text-sm uppercase tracking-widest font-bold">Your Progress</span>
                  <span className="text-violet-600 font-bold">2/5 Tasks</span>
               </div>
               <div className="w-full bg-slate-100 h-2 rounded-full mb-10">
                  <div className="bg-violet-600 h-2 rounded-full w-[40%]"></div>
               </div>

               <div className="space-y-6">
                  {checklist.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-slate-50 hover:bg-slate-50 transition-colors">
                       <div className="flex items-center space-x-4">
                         <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${item.completed ? 'bg-green-500 border-green-500' : 'border-slate-300'}`}>
                           {item.completed && <CheckCircle size={16} className="text-white" />}
                         </div>
                         <span className={`font-medium ${item.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{item.task}</span>
                       </div>
                       {!item.completed && <button className="text-xs font-bold text-violet-600 uppercase">Do Now</button>}
                    </div>
                  ))}
               </div>
            </div>
          </div>

          {/* Right: AI Guidance */}
          <div className="flex-1 lg:max-w-md">
            <div className="bg-white rounded-3xl p-8 shadow-xl border-t-4 border-violet-500 h-full">
              <div className="flex items-center space-x-3 mb-6">
                 <div className="p-3 bg-violet-100 rounded-2xl text-violet-600">
                   <Sparkles size={24} />
                 </div>
                 <h3 className="text-2xl font-bold serif">ZelyBra AI Guide</h3>
              </div>

              <div className="mb-8">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Where are you now?</label>
                <div className="flex flex-wrap gap-2">
                  {stages.map(s => (
                    <button 
                      key={s} 
                      onClick={() => setStage(s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${stage === s ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-2xl relative min-h-[200px]">
                {loadingTips ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-3">
                    <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 text-xs italic">Consulting wedding experts...</p>
                  </div>
                ) : (
                  <>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-line italic">"{tips}"</p>
                    <div className="absolute -top-3 -right-3 p-2 bg-yellow-400 text-white rounded-full shadow-lg">
                      <Lightbulb size={16} />
                    </div>
                  </>
                )}
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100">
                 <button className="w-full flex items-center justify-center space-x-2 text-violet-600 font-bold hover:underline">
                   <Clock size={18} />
                   <span>View Full Planning Timeline</span>
                 </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlanningTools;
