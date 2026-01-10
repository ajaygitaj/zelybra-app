
import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Users, ChevronDown, Sparkles, Star, ShieldCheck, Clock, IndianRupee } from 'lucide-react';
import { CelebrationType, SearchFilters } from '../types';
import { CELEBRATION_TYPES, SERVICE_CATEGORIES, GUEST_RANGES } from '../constants';
import { usePlanningContext } from '../contexts/PlanningContext';

interface HeroProps {
    onSearch: (filters: SearchFilters) => void;
    onStartOnboarding: (celebrationType?: CelebrationType, city?: string, guests?: string) => void;
}

// Floating vendor card data
const FLOATING_VENDORS = [
    { name: 'Blooming Tales Floristry', category: 'Florists', rating: 4.9, price: '₹1,500', image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=100&h=100&fit=crop', position: 'left-top' },
    { name: 'Golden Lens Photography', category: 'Photographers', rating: 5.0, price: '₹2,800', image: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=100&h=100&fit=crop', position: 'left-mid' },
    { name: 'Sweet Artistry Cakes', category: 'Cakes', rating: 4.8, price: '₹500', image: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=100&h=100&fit=crop', position: 'left-bottom' },
    { name: 'Groove Collective Band', category: 'Entertainment', rating: 4.9, price: '₹3,000', image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=100&h=100&fit=crop', position: 'right-top' },
    { name: 'The Grand Ballroom', category: 'Venues', rating: 4.7, price: '₹5,000', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=100&h=100&fit=crop', position: 'right-mid' },
    { name: 'Radiant Beauty Studio', category: 'Makeup', rating: 5.0, price: '₹250', image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=100&h=100&fit=crop', position: 'right-bottom' },
];

const Hero: React.FC<HeroProps> = ({ onSearch, onStartOnboarding }) => {
    const [celebrationType, setCelebrationType] = useState<CelebrationType | ''>('');
    const [city, setCity] = useState('');
    const [guests, setGuests] = useState('');
    const [showCelebrationDropdown, setShowCelebrationDropdown] = useState(false);
    const [showCityDropdown, setShowCityDropdown] = useState(false);
    const [showGuestsDropdown, setShowGuestsDropdown] = useState(false);

    // Planning context for saving intent
    const { setPlanningIntent } = usePlanningContext();

    // Refs for click-outside detection
    const celebrationRef = useRef<HTMLDivElement>(null);
    const cityRef = useRef<HTMLDivElement>(null);
    const guestsRef = useRef<HTMLDivElement>(null);

    // Click-outside handler using useEffect
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;

            if (celebrationRef.current && !celebrationRef.current.contains(target)) {
                setShowCelebrationDropdown(false);
            }
            if (cityRef.current && !cityRef.current.contains(target)) {
                setShowCityDropdown(false);
            }
            if (guestsRef.current && !guestsRef.current.contains(target)) {
                setShowGuestsDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = () => {
        const filters: SearchFilters = {};
        if (celebrationType) filters.celebrationType = celebrationType as CelebrationType;
        if (city) filters.city = city;
        if (guests) filters.guests = guests;

        // Save to planning context for persistence
        setPlanningIntent({
            celebrationType: celebrationType ? celebrationType as CelebrationType : undefined,
            city: city || undefined,
            guestRange: guests || undefined,
        });

        onSearch(filters);
    };

    const popularCities = ['Mumbai', 'Delhi NCR', 'Bangalore', 'Hyderabad', 'Jaipur'];

    const FloatingCard = ({ vendor, className }: { vendor: typeof FLOATING_VENDORS[0], className?: string }) => (
        <div className={`absolute z-10 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-3 shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer group ${className}`}>
            <div className="flex items-start gap-3">
                <img src={vendor.image} className="w-14 h-14 rounded-xl object-cover" alt={vendor.name} />
                <div className="min-w-0">
                    <h4 className="text-white font-semibold text-sm truncate max-w-[120px]">{vendor.name}</h4>
                    <p className="text-white/60 text-xs">{vendor.category}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="flex items-center gap-0.5 text-amber-400 text-xs font-medium">
                            <Star size={10} fill="currentColor" /> {vendor.rating}
                        </span>
                        <span className="text-white/50 text-xs">From {vendor.price}</span>
                    </div>
                </div>
            </div>
        </div>
    );


    return (
        <div className="relative overflow-hidden">

            {/* Dark Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-stone-950 via-purple-950 to-pink-950" />

            {/* Animated Glow Effects */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-600/20 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-fuchsia-600/10 rounded-full blur-[150px]" />

            {/* Subtle Grid Pattern */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

            {/* Main Content */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 min-h-[85vh] flex flex-col justify-center">

                {/* Floating Vendor Cards - Left Side */}
                <div className="hidden lg:block">
                    <FloatingCard vendor={FLOATING_VENDORS[0]} className="top-[15%] left-[3%] rotate-[-6deg] hover:rotate-0" />
                    <FloatingCard vendor={FLOATING_VENDORS[1]} className="top-[40%] left-[5%] rotate-[3deg] hover:rotate-0" />
                    <FloatingCard vendor={FLOATING_VENDORS[2]} className="top-[65%] left-[2%] rotate-[-4deg] hover:rotate-0" />
                </div>

                {/* Floating Vendor Cards - Right Side */}
                <div className="hidden lg:block">
                    <FloatingCard vendor={FLOATING_VENDORS[3]} className="top-[15%] right-[3%] rotate-[6deg] hover:rotate-0" />
                    <FloatingCard vendor={FLOATING_VENDORS[4]} className="top-[40%] right-[5%] rotate-[-3deg] hover:rotate-0" />
                    <FloatingCard vendor={FLOATING_VENDORS[5]} className="top-[65%] right-[2%] rotate-[4deg] hover:rotate-0" />
                </div>

                {/* Center Content */}
                <div className="max-w-3xl mx-auto text-center relative" style={{ zIndex: 1001 }}>
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-8">
                        <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse" />
                        <span className="text-white/80 text-sm font-medium">Trusted by 50,000+ happy celebrations</span>
                    </div>

                    {/* Headline */}
                    <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                        Find & book vendors for
                        <span className="block bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent">
                            your celebration
                        </span>
                    </h1>

                    <p className="text-white/60 text-lg md:text-xl mb-10 max-w-xl mx-auto">
                        5,000+ verified vendors. Transparent pricing. Instant booking.
                    </p>

                    {/* Search Box - Glassmorphism */}
                    <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-2 shadow-2xl mb-8" style={{ zIndex: 1002 }}>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">

                            {/* Celebration Type */}
                            <div ref={celebrationRef} className="relative" style={{ zIndex: 1005 }}>
                                <button
                                    onClick={() => {
                                        setShowCelebrationDropdown(!showCelebrationDropdown);
                                        setShowCityDropdown(false);
                                        setShowGuestsDropdown(false);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 transition text-left"
                                >
                                    <Sparkles size={18} className="text-pink-400 flex-shrink-0" />
                                    <div className="flex-grow min-w-0">
                                        <p className="text-xs text-white/50 font-medium">Event Type</p>
                                        <p className="text-sm font-semibold text-white truncate">
                                            {celebrationType ? CELEBRATION_TYPES.find(c => c.type === celebrationType)?.label : 'All Events'}
                                        </p>
                                    </div>
                                    <ChevronDown size={14} className={`text-white/50 flex-shrink-0 transition-transform ${showCelebrationDropdown ? 'rotate-180' : ''}`} />
                                </button>

                                {showCelebrationDropdown && (
                                    <div
                                        className="absolute top-full left-0 mt-2 bg-white rounded-xl border border-stone-200 shadow-2xl min-w-[220px] max-h-80 overflow-y-auto"
                                        style={{ zIndex: 2000 }}
                                    >
                                        <button
                                            onClick={() => { setCelebrationType(''); setShowCelebrationDropdown(false); }}
                                            className="w-full px-4 py-3 text-left hover:bg-pink-50 text-sm font-medium text-stone-600 border-b border-stone-100"
                                        >
                                            All Events
                                        </button>
                                        {CELEBRATION_TYPES.map(c => (
                                            <button
                                                key={c.type}
                                                onClick={() => { setCelebrationType(c.type); setShowCelebrationDropdown(false); }}
                                                className="w-full px-4 py-3 text-left hover:bg-pink-50 flex items-center gap-3 transition-colors"
                                            >
                                                <span className="text-xl">{c.icon}</span>
                                                <span className="text-sm font-medium text-stone-700">{c.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* City */}
                            <div ref={cityRef} className="relative md:border-l md:border-white/10" style={{ zIndex: 1004 }}>
                                <button
                                    onClick={() => {
                                        setShowCityDropdown(!showCityDropdown);
                                        setShowCelebrationDropdown(false);
                                        setShowGuestsDropdown(false);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 transition text-left"
                                >
                                    <MapPin size={18} className="text-pink-400 flex-shrink-0" />
                                    <div className="flex-grow min-w-0">
                                        <p className="text-xs text-white/50 font-medium">Location</p>
                                        <p className="text-sm font-semibold text-white truncate">
                                            {city || 'All Cities'}
                                        </p>
                                    </div>
                                    <ChevronDown size={14} className={`text-white/50 flex-shrink-0 transition-transform ${showCityDropdown ? 'rotate-180' : ''}`} />
                                </button>

                                {showCityDropdown && (
                                    <div
                                        className="absolute top-full left-0 mt-2 bg-white rounded-xl border border-stone-200 shadow-2xl min-w-[200px] max-h-80 overflow-y-auto"
                                        style={{ zIndex: 2000 }}
                                    >
                                        <button
                                            onClick={() => { setCity(''); setShowCityDropdown(false); }}
                                            className="w-full px-4 py-3 text-left hover:bg-pink-50 text-sm font-medium text-stone-600 border-b border-stone-100"
                                        >
                                            All Cities
                                        </button>
                                        <div className="px-4 py-2 text-xs font-semibold text-stone-400 uppercase bg-stone-50">Popular</div>
                                        {popularCities.map(c => (
                                            <button
                                                key={c}
                                                onClick={() => { setCity(c); setShowCityDropdown(false); }}
                                                className="w-full px-4 py-3 text-left hover:bg-pink-50 text-sm font-medium text-stone-700 transition-colors"
                                            >
                                                {c}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Guests */}
                            <div ref={guestsRef} className="relative md:border-l md:border-white/10" style={{ zIndex: 1003 }}>
                                <button
                                    onClick={() => {
                                        setShowGuestsDropdown(!showGuestsDropdown);
                                        setShowCelebrationDropdown(false);
                                        setShowCityDropdown(false);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 transition text-left"
                                >
                                    <Users size={18} className="text-pink-400 flex-shrink-0" />
                                    <div className="flex-grow min-w-0">
                                        <p className="text-xs text-white/50 font-medium">Guests</p>
                                        <p className="text-sm font-semibold text-white truncate">
                                            {guests || 'Any Size'}
                                        </p>
                                    </div>
                                    <ChevronDown size={14} className={`text-white/50 flex-shrink-0 transition-transform ${showGuestsDropdown ? 'rotate-180' : ''}`} />
                                </button>

                                {showGuestsDropdown && (
                                    <div
                                        className="absolute top-full left-0 mt-2 bg-white rounded-xl border border-stone-200 shadow-2xl min-w-[200px] max-h-80 overflow-y-auto"
                                        style={{ zIndex: 2000 }}
                                    >
                                        <button
                                            onClick={() => { setGuests(''); setShowGuestsDropdown(false); }}
                                            className="w-full px-4 py-3 text-left hover:bg-pink-50 text-sm font-medium text-stone-600 border-b border-stone-100"
                                        >
                                            Any Size
                                        </button>
                                        {GUEST_RANGES.map(g => (
                                            <button
                                                key={g.value}
                                                onClick={() => { setGuests(g.value); setShowGuestsDropdown(false); }}
                                                className="w-full px-4 py-3 text-left hover:bg-pink-50 flex items-center gap-3 transition-colors"
                                            >
                                                <span className="text-xl">{g.icon}</span>
                                                <span className="text-sm font-medium text-stone-700">{g.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Search Button */}
                            <button
                                onClick={handleSearch}
                                className="flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-500 hover:to-fuchsia-500 text-white font-semibold px-6 py-3.5 rounded-xl transition-all shadow-lg shadow-pink-600/30 hover:shadow-xl hover:shadow-pink-600/40"
                            >
                                <Search size={18} />
                                <span>Search</span>
                            </button>
                        </div>
                    </div>

                    {/* Quick Category Links */}
                    <div className="flex flex-wrap justify-center gap-2 mb-6">
                        {SERVICE_CATEGORIES.slice(0, 6).map(cat => (
                            <button
                                key={cat.value}
                                onClick={() => onSearch({ category: cat.value })}
                                className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 text-white/80 text-sm font-medium rounded-full transition"
                            >
                                {cat.value}
                            </button>
                        ))}
                    </div>

                    {/* Start Planning CTA */}
                    <div className="flex justify-center mb-10">
                        <button
                            onClick={() => onStartOnboarding(
                                celebrationType ? celebrationType as CelebrationType : undefined,
                                city || undefined,
                                guests || undefined
                            )}
                            className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-medium rounded-xl transition-all hover:scale-105"
                        >
                            <Sparkles size={18} className="text-pink-400" />
                            <span>Start Planning Your Celebration</span>
                        </button>
                    </div>

                    {/* Stats Row */}
                    <div className="flex flex-wrap justify-center gap-8 md:gap-12">
                        {[
                            { icon: <ShieldCheck size={18} />, value: '5,000+', label: 'Verified Vendors' },
                            { icon: <Star size={18} />, value: '50K+', label: 'Happy Celebrations' },
                            { icon: <Clock size={18} />, value: '2 Hour', label: 'Avg Response' },
                            { icon: <IndianRupee size={18} />, value: '₹100Cr+', label: 'Events Booked' },
                        ].map((stat, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <div className="text-pink-400">{stat.icon}</div>
                                <div className="text-left">
                                    <p className="text-white font-bold">{stat.value}</p>
                                    <p className="text-white/40 text-xs">{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Hero;
