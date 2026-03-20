import React, { useState, useEffect } from 'react';
import { useServicesIntent, EventType } from '../../contexts/ServicesIntentContext';
import { ArrowRight, MapPin, Search } from 'lucide-react';

const EVENT_TYPES: EventType[] = ['Wedding', 'Birthday', 'Engagement', 'Corporate', 'Party'];

const COMMON_NEEDS: Record<string, string[]> = {
    'Wedding': ['Venue', 'Catering', 'Photography', 'Decor', 'Makeup'],
    'Birthday': ['Venue', 'Decor', 'Catering', 'Cake', 'Entertainment'],
    'Engagement': ['Venue', 'Photography', 'Decor', 'Catering'],
    'Corporate': ['Venue', 'Catering', 'AV Setup', 'Transport'],
    'Party': ['Venue', 'DJ', 'Catering', 'Decor', 'Bartender']
};

export const ConversationalHero: React.FC = () => {
    const { intent, setEventType, toggleNeed, setCity } = useServicesIntent();
    const [step, setStep] = useState<number>(1);
    
    // Auto-advance logic
    useEffect(() => {
        if (intent.eventType && step === 1) {
            setTimeout(() => setStep(2), 300);
        }
    }, [intent.eventType, step]);

    const handleSearch = () => {
        // Trigger the personalized feed load (handled by ServicesPage or Context)
        document.getElementById('services-feed')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="relative text-white py-12 md:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[70vh] flex flex-col justify-center">
            {/* Dark Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-stone-950 via-purple-950 to-pink-950" />

            {/* Animated Glow Effects */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-600/20 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />

            <div className="max-w-4xl mx-auto relative z-10 w-full text-center">
                <h1 className="text-3xl md:text-5xl font-display font-bold mb-8 text-white">
                    Let's build your perfect
                    <span className="block mt-2 bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent">
                        celebration.
                    </span>
                </h1>

                {/* The Conversational Engine Container */}
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 md:p-10 shadow-2xl text-left max-w-3xl mx-auto">
                    
                    {/* Step 1: Event Type */}
                    <div className={`transition-all duration-500 ${step >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 hidden'}`}>
                        <label className="block text-xl font-medium text-white mb-4">What are you planning?</label>
                        <div className="flex flex-wrap gap-3">
                            {EVENT_TYPES.map(type => (
                                <button
                                    key={type}
                                    onClick={() => { setEventType(type); setStep(2); }}
                                    className={`px-5 py-2.5 rounded-full font-medium transition-all ${
                                        intent.eventType === type 
                                        ? 'bg-pink-600 text-white shadow-[0_0_15px_rgba(219,39,119,0.5)]' 
                                        : 'bg-white/5 border border-white/20 text-white hover:bg-white/20'
                                    }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Step 2: Needs */}
                    {step >= 2 && intent.eventType && (
                        <div className={`mt-8 pt-8 border-t border-white/10 transition-all duration-500 animate-fadeIn`}>
                            <label className="block text-xl font-medium text-white mb-4">What do you need for your {intent.eventType}?</label>
                            <div className="flex flex-wrap gap-3">
                                {COMMON_NEEDS[intent.eventType]?.map(need => (
                                    <button
                                        key={need}
                                        onClick={() => toggleNeed(need)}
                                        className={`px-5 py-2.5 rounded-full font-medium transition-all ${
                                            intent.needs.includes(need)
                                            ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(147,51,234,0.5)]' 
                                            : 'bg-white/5 border border-white/20 text-white hover:bg-white/20'
                                        }`}
                                    >
                                        {need}
                                    </button>
                                ))}
                            </div>
                            
                            {intent.needs.length > 0 && (
                                <div className="mt-8 flex justify-end">
                                   <button 
                                      onClick={() => setStep(3)}
                                      className="flex items-center gap-2 bg-white text-stone-950 px-6 py-2.5 rounded-xl font-bold hover:bg-stone-200 transition-colors"
                                   >
                                       Next <ArrowRight size={18} />
                                   </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 3: Location / Finalize */}
                    {step >= 3 && (
                        <div className={`mt-8 pt-8 border-t border-white/10 transition-all duration-500 animate-fadeIn flex flex-col md:flex-row gap-4 items-end justify-between`}>
                            <div className="w-full md:w-1/2">
                                <label className="block text-sm font-medium text-white/70 mb-2">City</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <MapPin size={18} className="text-white/40" />
                                    </div>
                                    <input 
                                        type="text"
                                        placeholder="e.g. Mumbai, Delhi"
                                        value={intent.city || ''}
                                        onChange={(e) => setCity(e.target.value)}
                                        className="w-full bg-stone-950/50 border border-white/20 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500"
                                    />
                                </div>
                            </div>
                            
                            <button
                                onClick={handleSearch}
                                disabled={!intent.city}
                                className="w-full md:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white px-8 py-3.5 rounded-xl font-bold hover:shadow-[0_0_20px_rgba(219,39,119,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Search size={18} /> Show My Options
                            </button>
                        </div>
                    )}
                </div>
                
                {/* Frictionless Entry - Quick Actions */}
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                   <p className="text-white/40 text-sm w-full mb-1">Or jump straight in:</p>
                   {['🔥 Top Rated Near You', '💰 Packages Under ₹50K', '⚡ Available This Weekend'].map(action => (
                       <button key={action} className="bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 text-xs font-medium px-4 py-2 rounded-full backdrop-blur-md transition-colors">
                           {action}
                       </button>
                   ))}
                </div>
            </div>
        </div>
    );
};
