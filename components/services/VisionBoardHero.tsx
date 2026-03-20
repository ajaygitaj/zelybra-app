import React, { useState, useEffect } from 'react';
import { ChevronRight, Sparkles, MapPin, X, ArrowUpRight, Search, Wand2 } from 'lucide-react';

const VISIONS = [
    {
        id: 'royal-wedding',
        title: 'The Royal Palace Wedding',
        subtitle: 'Heritage venues, opulent floral setups, and classic elegance.',
        image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80',
        color: 'from-amber-900/80 via-stone-900/60 to-stone-950',
        tags: ['Heritage Venue', 'Luxury Decor', 'Traditional Catering']
    },
    {
        id: 'neon-sangeet',
        title: 'Neon After-Party Sangeet',
        subtitle: 'High energy, LED dancefloors, live DJs, and unlimited cocktails.',
        image: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80',
        color: 'from-fuchsia-900/80 via-purple-900/60 to-stone-950',
        tags: ['Club Venue', 'DJ & AV', 'Mixologists']
    },
    {
        id: 'beach-sunset',
        title: 'Coastal Sunset Vows',
        subtitle: 'Intimate beach resorts, acoustic music, and golden hour magic.',
        image: 'https://images.unsplash.com/photo-1544256729-ea848074d2fe?auto=format&fit=crop&q=80',
        color: 'from-blue-900/80 via-teal-900/60 to-stone-950',
        tags: ['Beach Resort', 'Acoustic Band', 'Seafood Catering']
    }
];

export const VisionBoardHero: React.FC = () => {
    const [activeVision, setActiveVision] = useState(0);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    // Auto-advance vision every 6s if not interacting
    useEffect(() => {
        if (isSheetOpen || isSearchOpen) return;
        const timer = setInterval(() => {
            setActiveVision(prev => (prev + 1) % VISIONS.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [isSheetOpen, isSearchOpen]);

    const vision = VISIONS[activeVision];

    return (
        <div className="relative w-full h-[85vh] md:h-[90vh] bg-stone-950 overflow-hidden flex flex-col">
            {/* Full Screen Background Image with cross-fade */}
            {VISIONS.map((v, idx) => (
                <div 
                    key={v.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ${idx === activeVision ? 'opacity-100 z-0' : 'opacity-0 -z-10'}`}
                >
                    <img src={v.image} alt={v.title} className="w-full h-full object-cover" />
                    <div className={`absolute inset-0 bg-gradient-to-b ${v.color} opacity-90`} />
                </div>
            ))}

            {/* Glowing Orbs */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-[120px] mix-blend-overlay pointer-events-none" />

            {/* Header / Nav Overlay */}
            <div className="relative z-10 w-full px-6 py-8 flex justify-between items-center">
                <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 text-white text-xs font-semibold uppercase tracking-widest">
                    Zelybra Visions
                </div>
                <button 
                  onClick={() => setIsSearchOpen(true)}
                  className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all"
                >
                    <Search size={18} />
                </button>
            </div>

            {/* Main Carousel Content */}
            <div className="relative z-10 flex-grow flex flex-col justify-end pb-12 px-6 md:px-16 max-w-5xl mx-auto w-full">
                
                {/* Vision Indicators */}
                <div className="flex gap-2 mb-6">
                    {VISIONS.map((_, idx) => (
                        <div 
                            key={idx} 
                            onClick={() => setActiveVision(idx)}
                            className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${idx === activeVision ? 'w-8 bg-white' : 'w-2 bg-white/30'}`} 
                        />
                    ))}
                </div>

                <div className="animate-fadeIn">
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-white leading-tight mb-3 drop-shadow-xl flex items-center gap-3">
                        {vision.title} <Sparkles className="text-pink-400 w-8 h-8 md:w-12 md:h-12 hidden md:block" />
                    </h1>
                    <p className="text-white/80 text-lg md:text-xl font-medium max-w-2xl mb-6 leading-relaxed drop-shadow-md">
                        {vision.subtitle}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-8">
                        {vision.tags.map(tag => (
                            <span key={tag} className="px-3 py-1 bg-black/30 backdrop-blur-sm border border-white/10 rounded-md text-white/90 text-sm">
                                {tag}
                            </span>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <button 
                            onClick={() => setIsSheetOpen(true)}
                            className="group flex items-center justify-between gap-4 bg-white text-stone-950 px-8 py-5 rounded-2xl font-bold text-lg hover:bg-stone-100 transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)]"
                        >
                            <span className="flex items-center gap-2"><Sparkles size={20} className="text-pink-600"/> Bring this vision to life</span>
                            <div className="w-8 h-8 rounded-full bg-stone-950 flex items-center justify-center text-white group-hover:bg-pink-600 transition-colors">
                                <ArrowUpRight size={16} />
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Bottom Form Drawer (The Concierge Sheet) */}
            <div className={`fixed inset-0 z-[100] flex items-end justify-center pointer-events-none transition-all duration-500 ${isSheetOpen ? 'opacity-100' : 'opacity-0'}`}>
                {/* Backdrop */}
                <div 
                    className={`absolute inset-0 bg-stone-950/60 backdrop-blur-sm transition-opacity duration-500 ${isSheetOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                    onClick={() => setIsSheetOpen(false)}
                />
                
                {/* Sheet */}
                <div className={`relative w-full max-w-3xl bg-white rounded-t-[2.5rem] p-6 pb-10 md:p-10 transition-transform duration-500 delay-100 ease-out ${isSheetOpen ? 'translate-y-0 pointer-events-auto' : 'translate-y-full pointer-events-none'}`}>
                    <div className="w-12 h-1.5 bg-stone-200 rounded-full mx-auto mb-8" />
                    <button onClick={() => setIsSheetOpen(false)} className="absolute top-6 right-6 p-2 bg-stone-100 text-stone-500 hover:text-stone-900 rounded-full">
                        <X size={20} />
                    </button>

                    <h3 className="text-2xl font-display font-bold text-stone-900 mb-2">Curating the {vision.title}</h3>
                    <p className="text-stone-500 mb-8">Tell us where and when, and we'll assemble the exact vendor packages to make this a reality.</p>

                    <div className="space-y-5">
                        <div className="relative">
                            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider ml-1 mb-1 block">Your City</label>
                            <div className="relative flex items-center">
                                <MapPin size={20} className="absolute left-4 text-stone-400" />
                                <input type="text" placeholder="e.g. Mumbai, Kerala" className="w-full bg-stone-50 border border-stone-200 rounded-xl py-4 pl-12 pr-4 text-stone-900 font-medium focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all" />
                            </div>
                        </div>

                        <div className="relative">
                            <label className="text-xs font-bold text-stone-400 uppercase tracking-wider ml-1 mb-1 block">Expected Budget</label>
                            <div className="flex flex-wrap gap-2">
                                {['Premium (₹5L+)', 'Luxury (₹15L+)', 'Ultra Luxury (₹50L+)'].map(b => (
                                    <button key={b} className="px-5 py-3 border border-stone-200 rounded-xl text-stone-600 font-medium hover:border-pink-500 hover:bg-pink-50 hover:text-pink-700 transition-all">
                                        {b}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button onClick={() => { setIsSheetOpen(false); document.getElementById('services-grid')?.scrollIntoView({behavior: 'smooth'})}} className="w-full mt-4 bg-stone-950 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-pink-600 transition-colors shadow-lg">
                            Show Top Vendor Bundles <ChevronRight size={18} />
                        </button>
                    </div>

                    <div className="mt-8 pt-6 border-t border-stone-100">
                        <p className="text-stone-500 text-sm font-medium">This bundle instantly curates:</p>
                        <div className="flex gap-4 mt-3">
                            {vision.tags.map(t => (
                                <div key={t} className="flex items-center gap-1.5 text-stone-800 text-sm font-bold">
                                    <CheckCircle size={16} className="text-emerald-500" /> {t}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Direct Search Overlay (Wand) */}
            <div className={`fixed inset-0 z-[110] flex items-start justify-center pt-20 px-4 pointer-events-none transition-all duration-300 ${isSearchOpen ? 'opacity-100' : 'opacity-0'}`}>
                <div 
                    className={`absolute inset-0 bg-stone-950/80 backdrop-blur-md transition-opacity ${isSearchOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                    onClick={() => setIsSearchOpen(false)}
                />
                <div className={`relative w-full max-w-2xl bg-white rounded-2xl p-2 transition-all duration-500 ease-out flex items-center shadow-2xl ${isSearchOpen ? 'translate-y-0 scale-100 pointer-events-auto' : '-translate-y-8 scale-95 pointer-events-none'}`}>
                    <Wand2 size={24} className="text-pink-500 ml-4" />
                    <input 
                        type="text" 
                        autoFocus={isSearchOpen}
                        placeholder="e.g. Top photographers in Bangalore under 1L" 
                        className="w-full bg-transparent border-none py-4 px-4 text-stone-900 text-lg font-medium focus:outline-none focus:ring-0 placeholder:text-stone-400" 
                    />
                    <button onClick={() => setIsSearchOpen(false)} className="p-3 bg-stone-100 text-stone-600 rounded-xl hover:bg-stone-200 pointer-events-auto">
                        <ArrowUpRight size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

// CheckCircle local export since it wasn't imported from lucide
function CheckCircle(props: any) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
