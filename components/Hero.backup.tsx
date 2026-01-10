
import React, { useState } from 'react';
import { Search, MapPin, Calendar, Users, ChevronDown, Sparkles, Star, Clock, ShieldCheck } from 'lucide-react';
import { CelebrationType, SearchFilters } from '../types';
import { CELEBRATION_TYPES, SERVICE_CATEGORIES, TOP_CITIES, GUEST_RANGES } from '../constants';

interface HeroProps {
    onSearch: (filters: SearchFilters) => void;
    onStartOnboarding: (celebrationType?: CelebrationType) => void;
}

const Hero: React.FC<HeroProps> = ({ onSearch, onStartOnboarding }) => {
    const [celebrationType, setCelebrationType] = useState<CelebrationType | ''>('');
    const [city, setCity] = useState('');
    const [eventDate, setEventDate] = useState('');
    const [guests, setGuests] = useState('');
    const [showCelebrationDropdown, setShowCelebrationDropdown] = useState(false);
    const [showCityDropdown, setShowCityDropdown] = useState(false);
    const [showGuestsDropdown, setShowGuestsDropdown] = useState(false);

    const handleSearch = () => {
        const filters: SearchFilters = {};
        if (celebrationType) filters.celebrationType = celebrationType as CelebrationType;
        if (city) filters.city = city;
        if (guests) filters.guests = guests;
        onSearch(filters);
    };

    const popularCities = ['Mumbai', 'Delhi NCR', 'Bangalore', 'Hyderabad', 'Jaipur'];

    return (
        <div className="relative bg-white">
            {/* Main Search Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">

                {/* Headline */}
                <div className="text-center mb-10">
                    <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 mb-3">
                        Find & book vendors for your celebration
                    </h1>
                    <p className="text-slate-500 text-lg max-w-2xl mx-auto">
                        5,000+ verified vendors across India. Transparent pricing. Instant booking.
                    </p>
                </div>

                {/* Search Box */}
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white border-2 border-slate-200 rounded-2xl p-2 shadow-lg hover:shadow-xl transition-shadow">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">

                            {/* Celebration Type */}
                            <div className="relative">
                                <button
                                    onClick={() => {
                                        setShowCelebrationDropdown(!showCelebrationDropdown);
                                        setShowCityDropdown(false);
                                        setShowGuestsDropdown(false);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl hover:bg-slate-50 transition text-left"
                                >
                                    <Sparkles size={20} className="text-pink-500 flex-shrink-0" />
                                    <div className="flex-grow min-w-0">
                                        <p className="text-xs text-slate-400 font-medium">Event Type</p>
                                        <p className="text-sm font-semibold text-slate-800 truncate">
                                            {celebrationType ? CELEBRATION_TYPES.find(c => c.type === celebrationType)?.label : 'All Events'}
                                        </p>
                                    </div>
                                    <ChevronDown size={16} className="text-slate-400 flex-shrink-0" />
                                </button>

                                {showCelebrationDropdown && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-slate-200 shadow-xl z-50 max-h-64 overflow-y-auto">
                                        <button
                                            onClick={() => { setCelebrationType(''); setShowCelebrationDropdown(false); }}
                                            className="w-full px-4 py-3 text-left hover:bg-slate-50 text-sm font-medium text-slate-600"
                                        >
                                            All Events
                                        </button>
                                        {CELEBRATION_TYPES.map(c => (
                                            <button
                                                key={c.type}
                                                onClick={() => { setCelebrationType(c.type); setShowCelebrationDropdown(false); }}
                                                className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3"
                                            >
                                                <span className="text-lg">{c.icon}</span>
                                                <span className="text-sm font-medium text-slate-700">{c.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* City */}
                            <div className="relative border-l border-slate-200">
                                <button
                                    onClick={() => {
                                        setShowCityDropdown(!showCityDropdown);
                                        setShowCelebrationDropdown(false);
                                        setShowGuestsDropdown(false);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl hover:bg-slate-50 transition text-left"
                                >
                                    <MapPin size={20} className="text-pink-500 flex-shrink-0" />
                                    <div className="flex-grow min-w-0">
                                        <p className="text-xs text-slate-400 font-medium">Location</p>
                                        <p className="text-sm font-semibold text-slate-800 truncate">
                                            {city || 'All Cities'}
                                        </p>
                                    </div>
                                    <ChevronDown size={16} className="text-slate-400 flex-shrink-0" />
                                </button>

                                {showCityDropdown && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-slate-200 shadow-xl z-50 max-h-64 overflow-y-auto">
                                        <button
                                            onClick={() => { setCity(''); setShowCityDropdown(false); }}
                                            className="w-full px-4 py-3 text-left hover:bg-slate-50 text-sm font-medium text-slate-600"
                                        >
                                            All Cities
                                        </button>
                                        <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase">Popular</div>
                                        {popularCities.map(c => (
                                            <button
                                                key={c}
                                                onClick={() => { setCity(c); setShowCityDropdown(false); }}
                                                className="w-full px-4 py-3 text-left hover:bg-slate-50 text-sm font-medium text-slate-700"
                                            >
                                                {c}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Guests */}
                            <div className="relative border-l border-slate-200">
                                <button
                                    onClick={() => {
                                        setShowGuestsDropdown(!showGuestsDropdown);
                                        setShowCelebrationDropdown(false);
                                        setShowCityDropdown(false);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl hover:bg-slate-50 transition text-left"
                                >
                                    <Users size={20} className="text-pink-500 flex-shrink-0" />
                                    <div className="flex-grow min-w-0">
                                        <p className="text-xs text-slate-400 font-medium">Guests</p>
                                        <p className="text-sm font-semibold text-slate-800 truncate">
                                            {guests || 'Any Size'}
                                        </p>
                                    </div>
                                    <ChevronDown size={16} className="text-slate-400 flex-shrink-0" />
                                </button>

                                {showGuestsDropdown && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
                                        <button
                                            onClick={() => { setGuests(''); setShowGuestsDropdown(false); }}
                                            className="w-full px-4 py-3 text-left hover:bg-slate-50 text-sm font-medium text-slate-600"
                                        >
                                            Any Size
                                        </button>
                                        {GUEST_RANGES.map(g => (
                                            <button
                                                key={g.value}
                                                onClick={() => { setGuests(g.value); setShowGuestsDropdown(false); }}
                                                className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3"
                                            >
                                                <span>{g.icon}</span>
                                                <span className="text-sm font-medium text-slate-700">{g.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Search Button */}
                            <button
                                onClick={handleSearch}
                                className="flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-semibold px-6 py-3.5 rounded-xl transition-all"
                            >
                                <Search size={20} />
                                <span>Search</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Category Links */}
                <div className="mt-8 text-center">
                    <p className="text-sm text-slate-400 mb-4">Popular Categories</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        {SERVICE_CATEGORIES.slice(0, 6).map(cat => (
                            <button
                                key={cat.value}
                                onClick={() => onSearch({ category: cat.value })}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-full transition"
                            >
                                {cat.value}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Trust Strip */}
            <div className="border-t border-slate-100 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                <ShieldCheck size={20} />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-slate-800">5,000+</p>
                                <p className="text-xs text-slate-500">Verified Vendors</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-10 h-10 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center">
                                <Star size={20} />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-slate-800">50K+</p>
                                <p className="text-xs text-slate-500">Happy Celebrations</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                                <Clock size={20} />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-slate-800">2 Hour</p>
                                <p className="text-xs text-slate-500">Avg Response Time</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-10 h-10 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center">
                                <Sparkles size={20} />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-slate-800">₹100Cr+</p>
                                <p className="text-xs text-slate-500">Events Booked</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recently Booked Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="font-display text-xl font-bold text-slate-900">Recently Booked</h2>
                        <p className="text-sm text-slate-500">Popular vendors in demand right now</p>
                    </div>
                    <button
                        onClick={() => onSearch({})}
                        className="text-sm font-semibold text-pink-600 hover:text-pink-700"
                    >
                        View All →
                    </button>
                </div>

                {/* Vendor Quick Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { name: 'The Grand Emerald', category: 'Venues', city: 'Mumbai', price: '₹1,500/plate', rating: 4.8, lastBooked: '2 hours ago' },
                        { name: 'Pixel Perfect Stories', category: 'Photographers', city: 'Delhi', price: '₹80,000/day', rating: 4.9, lastBooked: '45 mins ago' },
                        { name: 'Celebration Delights', category: 'Catering', city: 'Mumbai', price: '₹800/plate', rating: 4.7, lastBooked: '1 hour ago' },
                        { name: 'Dream Decorators', category: 'Decorators', city: 'Bangalore', price: '₹25,000', rating: 4.6, lastBooked: '3 hours ago' },
                    ].map((vendor, idx) => (
                        <div
                            key={idx}
                            onClick={() => onSearch({ category: vendor.category })}
                            className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-lg hover:border-pink-200 transition-all cursor-pointer group"
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <h3 className="font-semibold text-slate-800 group-hover:text-pink-600 transition">{vendor.name}</h3>
                                    <p className="text-xs text-slate-500">{vendor.category} · {vendor.city}</p>
                                </div>
                                <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-semibold">
                                    <Star size={10} fill="currentColor" />
                                    {vendor.rating}
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-bold text-slate-900">From {vendor.price}</p>
                                <p className="text-xs text-orange-600 font-medium">⚡ {vendor.lastBooked}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Click Outside Handler */}
            {(showCelebrationDropdown || showCityDropdown || showGuestsDropdown) && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => {
                        setShowCelebrationDropdown(false);
                        setShowCityDropdown(false);
                        setShowGuestsDropdown(false);
                    }}
                />
            )}
        </div>
    );
};

export default Hero;
