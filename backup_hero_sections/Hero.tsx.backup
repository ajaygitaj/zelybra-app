
import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Users, ChevronDown, Sparkles, Star, ShieldCheck, Clock, IndianRupee, Check, X } from 'lucide-react';
import { CelebrationType, SearchFilters } from '../types';
import { CELEBRATION_TYPES, SERVICE_CATEGORIES, GUEST_RANGES, TOP_CITIES } from '../constants';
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
    const [citySearch, setCitySearch] = useState('');

    // Mobile full-screen search modal
    const [showMobileSearch, setShowMobileSearch] = useState(false);
    const [mobileActiveStep, setMobileActiveStep] = useState<'event' | 'location' | 'guests' | null>(null);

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
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24 min-h-0 md:min-h-[85vh] flex flex-col justify-center">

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
                    <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 md:px-4 py-1.5 md:py-2 mb-4 md:mb-8">
                        <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse" />
                        <span className="text-white/80 text-xs md:text-sm font-medium">Trusted by 50,000+ happy celebrations</span>
                    </div>

                    {/* Headline */}
                    <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-3 md:mb-6 leading-tight">
                        Find & book vendors for
                        <span className="block bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent">
                            your celebration
                        </span>
                    </h1>

                    <p className="text-white/60 text-sm md:text-lg lg:text-xl mb-6 md:mb-10 max-w-xl mx-auto">
                        5,000+ verified vendors. Transparent pricing. Instant booking.
                    </p>

                    {/* Mobile: Tappable Search Bar (Opens Full Screen Modal) */}
                    <div className="md:hidden mb-4" style={{ zIndex: 1002 }}>
                        <button
                            onClick={() => setShowMobileSearch(true)}
                            className="w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 shadow-2xl text-left"
                        >
                            <div className="flex items-center gap-3">
                                <Search size={20} className="text-pink-400" />
                                <div className="flex-grow">
                                    <p className="text-white font-medium text-sm">
                                        {celebrationType || city || guests ? (
                                            <>
                                                {celebrationType ? CELEBRATION_TYPES.find(c => c.type === celebrationType)?.label : 'Any Event'}
                                                {city ? ` • ${city}` : ''}
                                                {guests ? ` • ${guests}` : ''}
                                            </>
                                        ) : (
                                            'Where are you celebrating?'
                                        )}
                                    </p>
                                    <p className="text-white/50 text-xs mt-0.5">Find vendors near you</p>
                                </div>
                                <ChevronDown size={16} className="text-white/50" />
                            </div>
                        </button>

                        {/* Mobile Stats Strip */}
                        <div className="mt-4 grid grid-cols-4 gap-2">
                            {[
                                { icon: <ShieldCheck size={14} />, value: '5,000+', label: 'Verified' },
                                { icon: <Star size={14} />, value: '50K+', label: 'Celebrations' },
                                { icon: <Clock size={14} />, value: '2 Hour', label: 'Response' },
                                { icon: <IndianRupee size={14} />, value: '₹100Cr+', label: 'Booked' },
                            ].map((stat, idx) => (
                                <div key={idx} className="text-center">
                                    <div className="text-pink-400 flex justify-center mb-1">{stat.icon}</div>
                                    <p className="text-white font-bold text-xs">{stat.value}</p>
                                    <p className="text-white/40 text-[10px]">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Desktop: Regular Search Box with Dropdowns */}
                    <div className="hidden md:block relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-2 shadow-2xl mb-4 md:mb-8" style={{ zIndex: 1002 }}>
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
                                    <>
                                        {/* Mobile: Full-screen bottom sheet */}
                                        <div className="md:hidden fixed inset-0 bg-black/50 z-[1999]" onClick={() => setShowCelebrationDropdown(false)} />
                                        <div
                                            className="fixed md:absolute bottom-0 md:top-full left-0 right-0 md:right-auto md:mt-2 bg-white rounded-t-3xl md:rounded-2xl shadow-xl border border-stone-100 overflow-hidden md:min-w-[280px] z-[2000]"
                                        >
                                            {/* Mobile Header */}
                                            <div className="md:hidden flex items-center justify-between p-4 border-b border-stone-100">
                                                <h3 className="font-semibold text-stone-800">Select Event Type</h3>
                                                <button onClick={() => setShowCelebrationDropdown(false)} className="p-2 hover:bg-stone-100 rounded-full">
                                                    <X size={20} className="text-stone-500" />
                                                </button>
                                            </div>
                                            <div className="p-2 max-h-[60vh] md:max-h-56 overflow-y-auto">
                                                <button
                                                    onClick={() => { setCelebrationType(''); setShowCelebrationDropdown(false); }}
                                                    className={`w-full px-4 py-3.5 md:py-3 text-left rounded-xl flex items-center justify-between transition-all ${!celebrationType ? 'bg-pink-50 text-pink-600' : 'hover:bg-stone-50 text-stone-700'}`}
                                                >
                                                    <span className="text-base md:text-sm font-medium">All Events</span>
                                                    {!celebrationType && (
                                                        <div className="w-5 h-5 bg-pink-600 rounded-full flex items-center justify-center">
                                                            <Check size={12} className="text-white" />
                                                        </div>
                                                    )}
                                                </button>
                                                <div className="h-px bg-stone-100 my-1" />
                                                {CELEBRATION_TYPES.map(c => (
                                                    <button
                                                        key={c.type}
                                                        onClick={() => { setCelebrationType(c.type); setShowCelebrationDropdown(false); }}
                                                        className={`w-full px-4 py-3.5 md:py-3 text-left rounded-xl flex items-center justify-between transition-all ${celebrationType === c.type ? 'bg-pink-50 text-pink-600' : 'hover:bg-stone-50 text-stone-700'}`}
                                                    >
                                                        <span className="text-base md:text-sm font-medium">{c.label}</span>
                                                        {celebrationType === c.type && (
                                                            <div className="w-5 h-5 bg-pink-600 rounded-full flex items-center justify-center">
                                                                <Check size={12} className="text-white" />
                                                            </div>
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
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
                                    <>
                                        {/* Mobile: Full-screen bottom sheet */}
                                        <div className="md:hidden fixed inset-0 bg-black/50 z-[1999]" onClick={() => setShowCityDropdown(false)} />
                                        <div
                                            className="fixed md:absolute bottom-0 md:top-full left-0 right-0 md:right-auto md:mt-2 bg-white rounded-t-3xl md:rounded-2xl shadow-xl border border-stone-100 overflow-hidden md:min-w-[280px] z-[2000]"
                                        >
                                            {/* Mobile Header */}
                                            <div className="md:hidden flex items-center justify-between p-4 border-b border-stone-100">
                                                <h3 className="font-semibold text-stone-800">Select Location</h3>
                                                <button onClick={() => setShowCityDropdown(false)} className="p-2 hover:bg-stone-100 rounded-full">
                                                    <X size={20} className="text-stone-500" />
                                                </button>
                                            </div>
                                            {/* Search Input */}
                                            <div className="p-3 border-b border-stone-100">
                                                <div className="relative">
                                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                                    <input
                                                        type="text"
                                                        placeholder="Search city..."
                                                        value={citySearch}
                                                        onChange={(e) => setCitySearch(e.target.value)}
                                                        className="w-full pl-9 pr-3 py-2.5 md:py-2 text-base md:text-sm bg-stone-50 border border-stone-200 rounded-lg outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                                                        autoFocus
                                                    />
                                                </div>
                                            </div>

                                            {/* City Options */}
                                            <div className="p-2 max-h-[50vh] md:max-h-56 overflow-y-auto">
                                                <button
                                                    onClick={() => { setCity(''); setCitySearch(''); setShowCityDropdown(false); }}
                                                    className={`w-full px-4 py-3.5 md:py-3 text-left rounded-xl flex items-center justify-between transition-all ${!city ? 'bg-pink-50 text-pink-600' : 'hover:bg-stone-50 text-stone-700'}`}
                                                >
                                                    <span className="text-base md:text-sm font-medium">All Cities</span>
                                                    {!city && (
                                                        <div className="w-5 h-5 bg-pink-600 rounded-full flex items-center justify-center">
                                                            <Check size={12} className="text-white" />
                                                        </div>
                                                    )}
                                                </button>
                                                <div className="h-px bg-stone-100 my-1" />

                                                {/* Show filtered results if searching, otherwise show popular */}
                                                {citySearch.trim() ? (
                                                    // Filtered search results
                                                    TOP_CITIES
                                                        .filter(c => c.value.toLowerCase().includes(citySearch.toLowerCase()))
                                                        .slice(0, 10)
                                                        .map(c => (
                                                            <button
                                                                key={c.value}
                                                                onClick={() => { setCity(c.value); setCitySearch(''); setShowCityDropdown(false); }}
                                                                className={`w-full px-4 py-3.5 md:py-3 text-left rounded-xl flex items-center justify-between transition-all ${city === c.value ? 'bg-pink-50 text-pink-600' : 'hover:bg-stone-50 text-stone-700'}`}
                                                            >
                                                                <span className="text-base md:text-sm font-medium">{c.value}</span>
                                                                {city === c.value && (
                                                                    <div className="w-5 h-5 bg-pink-600 rounded-full flex items-center justify-center">
                                                                        <Check size={12} className="text-white" />
                                                                    </div>
                                                                )}
                                                            </button>
                                                        ))
                                                ) : (
                                                    // Popular cities when not searching
                                                    <>
                                                        <div className="px-4 py-2 text-xs font-medium text-stone-400 uppercase">Popular</div>
                                                        {popularCities.map(c => (
                                                            <button
                                                                key={c}
                                                                onClick={() => { setCity(c); setShowCityDropdown(false); }}
                                                                className={`w-full px-4 py-3.5 md:py-3 text-left rounded-xl flex items-center justify-between transition-all ${city === c ? 'bg-pink-50 text-pink-600' : 'hover:bg-stone-50 text-stone-700'}`}
                                                            >
                                                                <span className="text-base md:text-sm font-medium">{c}</span>
                                                                {city === c && (
                                                                    <div className="w-5 h-5 bg-pink-600 rounded-full flex items-center justify-center">
                                                                        <Check size={12} className="text-white" />
                                                                    </div>
                                                                )}
                                                            </button>
                                                        ))}
                                                    </>
                                                )}

                                                {/* No results message */}
                                                {citySearch.trim() && TOP_CITIES.filter(c => c.value.toLowerCase().includes(citySearch.toLowerCase())).length === 0 && (
                                                    <div className="px-4 py-3 text-sm text-stone-400 text-center">
                                                        No cities found for "{citySearch}"
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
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
                                    <>
                                        {/* Mobile: Full-screen bottom sheet */}
                                        <div className="md:hidden fixed inset-0 bg-black/50 z-[1999]" onClick={() => setShowGuestsDropdown(false)} />
                                        <div
                                            className="fixed md:absolute bottom-0 md:top-full left-0 right-0 md:right-auto md:mt-2 bg-white rounded-t-3xl md:rounded-2xl shadow-xl border border-stone-100 overflow-hidden md:min-w-[240px] z-[2000]"
                                        >
                                            {/* Mobile Header */}
                                            <div className="md:hidden flex items-center justify-between p-4 border-b border-stone-100">
                                                <h3 className="font-semibold text-stone-800">Select Guest Count</h3>
                                                <button onClick={() => setShowGuestsDropdown(false)} className="p-2 hover:bg-stone-100 rounded-full">
                                                    <X size={20} className="text-stone-500" />
                                                </button>
                                            </div>
                                            <div className="p-2 max-h-[60vh] md:max-h-56 overflow-y-auto">
                                                <button
                                                    onClick={() => { setGuests(''); setShowGuestsDropdown(false); }}
                                                    className={`w-full px-4 py-3.5 md:py-3 text-left rounded-xl flex items-center justify-between transition-all ${!guests ? 'bg-pink-50 text-pink-600' : 'hover:bg-stone-50 text-stone-700'}`}
                                                >
                                                    <span className="text-base md:text-sm font-medium">Any Size</span>
                                                    {!guests && (
                                                        <div className="w-5 h-5 bg-pink-600 rounded-full flex items-center justify-center">
                                                            <Check size={12} className="text-white" />
                                                        </div>
                                                    )}
                                                </button>
                                                <div className="h-px bg-stone-100 my-1" />
                                                {GUEST_RANGES.map(g => (
                                                    <button
                                                        key={g.value}
                                                        onClick={() => { setGuests(g.value); setShowGuestsDropdown(false); }}
                                                        className={`w-full px-4 py-3.5 md:py-3 text-left rounded-xl flex items-center justify-between transition-all ${guests === g.value ? 'bg-pink-50 text-pink-600' : 'hover:bg-stone-50 text-stone-700'}`}
                                                    >
                                                        <div className="flex flex-col">
                                                            <span className="text-base md:text-sm font-medium">{g.label}</span>
                                                            <span className="text-xs text-stone-400">{g.value} guests</span>
                                                        </div>
                                                        {guests === g.value && (
                                                            <div className="w-5 h-5 bg-pink-600 rounded-full flex items-center justify-center">
                                                                <Check size={12} className="text-white" />
                                                            </div>
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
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

                    {/* Quick Category Links - Hidden on Mobile */}
                    <div className="hidden md:flex flex-wrap justify-center gap-2 mb-6">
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

                    {/* Start Planning CTA - Hidden on Mobile */}
                    <div className="hidden md:flex justify-center mb-10">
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

                    {/* Stats Row - Hidden on Mobile */}
                    <div className="hidden md:flex flex-wrap justify-center gap-4 md:gap-8 lg:gap-12">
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

            {/* Mobile Full-Screen Search Modal (Booking.com Style) */}
            {showMobileSearch && (
                <div className="md:hidden fixed inset-0 bg-white z-[9999] flex flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-4 border-b border-stone-100 bg-white">
                        <h2 className="text-lg font-bold text-stone-800">Find Vendors</h2>
                        <button
                            onClick={() => {
                                setShowMobileSearch(false);
                                setMobileActiveStep(null);
                            }}
                            className="p-2 hover:bg-stone-100 rounded-full"
                        >
                            <X size={24} className="text-stone-600" />
                        </button>
                    </div>

                    {/* Search Fields */}
                    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">

                        {/* Event Type Field */}
                        <div className="bg-stone-50 rounded-2xl overflow-hidden border border-stone-100">
                            <button
                                onClick={() => setMobileActiveStep(mobileActiveStep === 'event' ? null : 'event')}
                                className="w-full px-4 py-4 flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center">
                                        <Sparkles size={20} className="text-pink-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-xs text-stone-500 font-medium">Event Type</p>
                                        <p className="text-base font-semibold text-stone-800">
                                            {celebrationType ? CELEBRATION_TYPES.find(c => c.type === celebrationType)?.label : 'All Events'}
                                        </p>
                                    </div>
                                </div>
                                <ChevronDown size={20} className={`text-stone-400 transition-transform ${mobileActiveStep === 'event' ? 'rotate-180' : ''}`} />
                            </button>

                            {mobileActiveStep === 'event' && (
                                <div className="px-4 pb-4 space-y-2 max-h-60 overflow-y-auto">
                                    <button
                                        onClick={() => { setCelebrationType(''); setMobileActiveStep('location'); }}
                                        className={`w-full px-4 py-3 text-left rounded-xl flex items-center justify-between ${!celebrationType ? 'bg-pink-100 text-pink-700' : 'bg-white hover:bg-stone-100'}`}
                                    >
                                        <span className="font-medium">All Events</span>
                                        {!celebrationType && <Check size={18} className="text-pink-600" />}
                                    </button>
                                    {CELEBRATION_TYPES.map(c => (
                                        <button
                                            key={c.type}
                                            onClick={() => { setCelebrationType(c.type); setMobileActiveStep('location'); }}
                                            className={`w-full px-4 py-3 text-left rounded-xl flex items-center justify-between ${celebrationType === c.type ? 'bg-pink-100 text-pink-700' : 'bg-white hover:bg-stone-100'}`}
                                        >
                                            <span className="font-medium">{c.label}</span>
                                            {celebrationType === c.type && <Check size={18} className="text-pink-600" />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Location Field */}
                        <div className="bg-stone-50 rounded-2xl overflow-hidden border border-stone-100">
                            <button
                                onClick={() => setMobileActiveStep(mobileActiveStep === 'location' ? null : 'location')}
                                className="w-full px-4 py-4 flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center">
                                        <MapPin size={20} className="text-pink-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-xs text-stone-500 font-medium">Location</p>
                                        <p className="text-base font-semibold text-stone-800">
                                            {city || 'All Cities'}
                                        </p>
                                    </div>
                                </div>
                                <ChevronDown size={20} className={`text-stone-400 transition-transform ${mobileActiveStep === 'location' ? 'rotate-180' : ''}`} />
                            </button>

                            {mobileActiveStep === 'location' && (
                                <div className="px-4 pb-4 space-y-2">
                                    {/* Search */}
                                    <div className="relative mb-2">
                                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                        <input
                                            type="text"
                                            placeholder="Search city..."
                                            value={citySearch}
                                            onChange={(e) => setCitySearch(e.target.value)}
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-stone-200 rounded-xl text-base outline-none focus:border-pink-500"
                                        />
                                    </div>
                                    <div className="max-h-48 overflow-y-auto space-y-2">
                                        <button
                                            onClick={() => { setCity(''); setCitySearch(''); setMobileActiveStep('guests'); }}
                                            className={`w-full px-4 py-3 text-left rounded-xl flex items-center justify-between ${!city ? 'bg-pink-100 text-pink-700' : 'bg-white hover:bg-stone-100'}`}
                                        >
                                            <span className="font-medium">All Cities</span>
                                            {!city && <Check size={18} className="text-pink-600" />}
                                        </button>
                                        {(citySearch.trim()
                                            ? TOP_CITIES.filter(c => c.value.toLowerCase().includes(citySearch.toLowerCase())).slice(0, 8)
                                            : TOP_CITIES.slice(0, 8)
                                        ).map(c => (
                                            <button
                                                key={c.value}
                                                onClick={() => { setCity(c.value); setCitySearch(''); setMobileActiveStep('guests'); }}
                                                className={`w-full px-4 py-3 text-left rounded-xl flex items-center justify-between ${city === c.value ? 'bg-pink-100 text-pink-700' : 'bg-white hover:bg-stone-100'}`}
                                            >
                                                <span className="font-medium">{c.value}</span>
                                                {city === c.value && <Check size={18} className="text-pink-600" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Guests Field */}
                        <div className="bg-stone-50 rounded-2xl overflow-hidden border border-stone-100">
                            <button
                                onClick={() => setMobileActiveStep(mobileActiveStep === 'guests' ? null : 'guests')}
                                className="w-full px-4 py-4 flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center">
                                        <Users size={20} className="text-pink-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-xs text-stone-500 font-medium">Guests</p>
                                        <p className="text-base font-semibold text-stone-800">
                                            {guests ? `${guests} guests` : 'Any Size'}
                                        </p>
                                    </div>
                                </div>
                                <ChevronDown size={20} className={`text-stone-400 transition-transform ${mobileActiveStep === 'guests' ? 'rotate-180' : ''}`} />
                            </button>

                            {mobileActiveStep === 'guests' && (
                                <div className="px-4 pb-4 space-y-2 max-h-60 overflow-y-auto">
                                    <button
                                        onClick={() => { setGuests(''); setMobileActiveStep(null); }}
                                        className={`w-full px-4 py-3 text-left rounded-xl flex items-center justify-between ${!guests ? 'bg-pink-100 text-pink-700' : 'bg-white hover:bg-stone-100'}`}
                                    >
                                        <span className="font-medium">Any Size</span>
                                        {!guests && <Check size={18} className="text-pink-600" />}
                                    </button>
                                    {GUEST_RANGES.map(g => (
                                        <button
                                            key={g.value}
                                            onClick={() => { setGuests(g.value); setMobileActiveStep(null); }}
                                            className={`w-full px-4 py-3 text-left rounded-xl flex items-center justify-between ${guests === g.value ? 'bg-pink-100 text-pink-700' : 'bg-white hover:bg-stone-100'}`}
                                        >
                                            <div>
                                                <span className="font-medium block">{g.label}</span>
                                                <span className="text-sm text-stone-500">{g.value} guests</span>
                                            </div>
                                            {guests === g.value && <Check size={18} className="text-pink-600" />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bottom Search Button */}
                    <div className="px-4 py-4 border-t border-stone-100 bg-white">
                        <button
                            onClick={() => {
                                setShowMobileSearch(false);
                                setMobileActiveStep(null);
                                handleSearch();
                            }}
                            className="w-full bg-gradient-to-r from-pink-600 to-fuchsia-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-pink-600/30"
                        >
                            <Search size={20} />
                            Search Vendors
                        </button>
                    </div>
                </div>
            )}
        </div >
    );
};

export default Hero;
