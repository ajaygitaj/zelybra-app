
import React from 'react';
import { REAL_WEDDINGS } from '../constants';
import { Camera, IndianRupee, Tag, ArrowRight } from 'lucide-react';

const RealWeddings: React.FC = () => {
  return (
    <section className="py-24 bg-white font-inter">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-pink-600 mb-4">Real Choices, Real Joy</div>
            <h2 className="text-4xl md:text-5xl font-bold serif mb-2">Social Proof</h2>
            <p className="text-stone-500 font-light">See how couples actually planned their weddings on ZelyBra.</p>
          </div>
          <button className="hidden md:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-pink-600 hover:underline">View All Stories <ArrowRight size={14} /></button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {REAL_WEDDINGS.map(wedding => (
            <div key={wedding.id} className="relative group cursor-pointer overflow-hidden rounded-[3rem] aspect-[3/4.2] shadow-sm hover:shadow-2xl transition-all duration-700">
              <img
                src={wedding.image}
                alt={wedding.couple}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"></div>

              <div className="absolute top-8 left-8">
                <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 flex items-center gap-2">
                  <IndianRupee size={12} className="text-pink-400" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">{wedding.budgetRange}</span>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 p-10 text-white w-full">
                <div className="flex items-center text-white/60 text-[10px] font-black uppercase tracking-widest mb-3">
                  <Camera size={14} className="mr-2 text-pink-400" /> {wedding.vendorCount} Experts Used
                </div>
                <h3 className="text-3xl font-bold serif mb-2 leading-tight">{wedding.couple}</h3>
                <p className="text-white/50 text-sm font-light mb-8 italic">"{wedding.city} Celebration"</p>

                <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                  <div className="flex -space-x-3">
                    {wedding.vendorsUsed?.slice(0, 3).map((v, i) => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-stone-900 bg-white/10 backdrop-blur-md flex items-center justify-center overflow-hidden">
                        <img src={`https://i.pravatar.cc/100?img=${i + 20}`} className="w-full h-full object-cover opacity-80" />
                      </div>
                    ))}
                  </div>
                  <button className="text-[10px] font-black uppercase tracking-widest text-pink-400 flex items-center gap-2">Full Story <ArrowRight size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button className="w-full md:hidden mt-10 text-white bg-stone-900 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest">View All Stories</button>
      </div>
    </section>
  );
};

export default RealWeddings;

