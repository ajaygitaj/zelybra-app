import React from 'react';
import { REAL_WEDDINGS } from '../constants';
import { Camera, IndianRupee, Tag, ArrowRight } from 'lucide-react';

interface RealWeddingsProps {
  onViewAllStories?: () => void;
}

const RealWeddings: React.FC<RealWeddingsProps> = ({ onViewAllStories }) => {
  return (
    <section className="py-8 md:py-24 bg-gradient-to-b from-white to-stone-50/50 font-inter">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 md:mb-16 gap-4 md:gap-6">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-pink-600 mb-2 md:mb-4">Real Choices, Real Joy</div>
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold serif mb-1 md:mb-2">Social Proof</h2>
            <p className="text-stone-500 font-light text-sm md:text-base">See how couples actually planned their weddings on ZelyBra.</p>
          </div>
          <button
            onClick={onViewAllStories}
            className="hidden md:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-pink-600 hover:underline transition-all hover:gap-3"
          >
            View All Stories <ArrowRight size={14} />
          </button>
        </div>

        {/* Horizontal Scroll on Mobile, Grid on Desktop */}
        <div className="flex md:grid md:grid-cols-3 gap-4 md:gap-10 overflow-x-auto md:overflow-visible pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
          {REAL_WEDDINGS.map(wedding => (
            <div
              key={wedding.id}
              className="flex-shrink-0 w-72 md:w-auto relative group cursor-pointer overflow-hidden rounded-2xl md:rounded-[3rem] aspect-[3/4] md:aspect-[3/4.2] shadow-sm hover:shadow-2xl transition-all duration-700"
              onClick={onViewAllStories}
            >
              <img
                src={wedding.image}
                alt={wedding.couple}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"></div>

              <div className="absolute top-4 md:top-8 left-4 md:left-8">
                <div className="bg-white/10 backdrop-blur-md px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-white/20 flex items-center gap-1.5 md:gap-2">
                  <IndianRupee size={10} className="text-pink-400 md:w-3 md:h-3" />
                  <span className="text-[9px] md:text-[10px] font-black text-white uppercase tracking-widest">{wedding.budgetRange}</span>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 p-5 md:p-10 text-white w-full">
                <div className="flex items-center text-white/60 text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-2 md:mb-3">
                  <Camera size={12} className="mr-1.5 md:mr-2 text-pink-400" /> {wedding.vendorCount} Experts Used
                </div>
                <h3 className="text-xl md:text-3xl font-bold serif mb-1 md:mb-2 leading-tight">{wedding.couple}</h3>
                <p className="text-white/50 text-xs md:text-sm font-light mb-4 md:mb-8 italic">"{wedding.city} Celebration"</p>

                <div className="pt-4 md:pt-6 border-t border-white/10 flex items-center justify-between">
                  <div className="flex -space-x-2 md:-space-x-3">
                    {wedding.vendorsUsed?.slice(0, 3).map((v, i) => (
                      <div key={i} className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-stone-900 bg-white/10 backdrop-blur-md flex items-center justify-center overflow-hidden">
                        <img src={`https://i.pravatar.cc/100?img=${i + 20}`} className="w-full h-full object-cover opacity-80" />
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onViewAllStories?.(); }}
                    className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-pink-400 flex items-center gap-1.5 md:gap-2 hover:gap-2.5 md:hover:gap-3 transition-all"
                  >
                    Full Story <ArrowRight size={12} className="md:w-3.5 md:h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onViewAllStories}
          className="w-full md:hidden mt-6 text-white bg-stone-900 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-pink-600 transition-colors"
        >
          View All Stories
        </button>
      </div>
    </section>
  );
};

export default RealWeddings;

