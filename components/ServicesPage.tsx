
import React, { useState } from 'react';
import {
    Camera, Utensils, Music, Flower2, Cake,
    Sparkles, ChevronRight, Star, MapPin,
    CheckCircle2, ArrowRight, IndianRupee, Shield, Zap, Phone, MessageCircle,
    HelpCircle, ChevronDown, Clock, Users
} from 'lucide-react';

interface ServicesPageProps {
    onCategorySelect?: (category: string) => void;
    onContactUs?: () => void;
    onStartPlanning?: () => void;
}

const SERVICE_DETAILS = [
    {
        id: 'venues', name: 'Venues', icon: <Sparkles size={24} />,
        description: 'Find the perfect space for your celebration',
        longDescription: 'From intimate garden settings to grand ballrooms, discover venues that match your vision.',
        vendorCount: 450, avgRating: 4.7, priceRange: '₹50K - ₹25L',
        features: ['Capacity 50-2000+', 'In-house catering', 'Décor options', 'Parking available'],
        image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80',
        intentHint: 'Most booked for weddings'
    },
    {
        id: 'photographers', name: 'Photography', icon: <Camera size={24} />,
        description: 'Capture every precious moment',
        longDescription: 'Professional photographers specializing in candid, traditional, and cinematic styles.',
        vendorCount: 320, avgRating: 4.8, priceRange: '₹30K - ₹5L',
        features: ['Pre-event shoots', 'Same-day edits', 'Cinematic films', 'Drone coverage'],
        image: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80',
        intentHint: 'Essential for every celebration'
    },
    {
        id: 'catering', name: 'Catering', icon: <Utensils size={24} />,
        description: 'Delicious cuisine for every palate',
        longDescription: 'Multi-cuisine caterers offering everything from traditional feasts to fusion menus.',
        vendorCount: 280, avgRating: 4.6, priceRange: '₹500 - ₹3K per plate',
        features: ['Live counters', 'Custom menus', 'Dietary options', 'Tasting sessions'],
        image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80',
        intentHint: 'Popular for large gatherings'
    },
    {
        id: 'decorators', name: 'Decorators', icon: <Flower2 size={24} />,
        description: 'Transform your venue into a dream',
        longDescription: 'Expert decorators creating stunning setups from minimal chic to royal grandeur.',
        vendorCount: 210, avgRating: 4.7, priceRange: '₹50K - ₹15L',
        features: ['Theme design', 'Floral arrangements', 'Lighting', 'Stage setup'],
        image: 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=800&q=80',
        intentHint: 'Best for theme-focused events'
    },
    {
        id: 'entertainment', name: 'Entertainment', icon: <Music size={24} />,
        description: 'Keep your guests entertained',
        longDescription: 'DJs, live bands, choreographers, and unique entertainment options.',
        vendorCount: 150, avgRating: 4.5, priceRange: '₹25K - ₹5L',
        features: ['DJ & sound', 'Live bands', 'Choreography', 'Games & activities'],
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80',
        intentHint: 'Perfect for sangeet & parties'
    },
    {
        id: 'cakes', name: 'Cakes & Desserts', icon: <Cake size={24} />,
        description: 'Sweet endings to perfect celebrations',
        longDescription: 'Custom cakes, dessert tables, and sweet treats for every occasion.',
        vendorCount: 180, avgRating: 4.8, priceRange: '₹5K - ₹1L',
        features: ['Custom designs', 'Eggless options', 'Dessert counters', 'Theme cakes'],
        image: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=800&q=80',
        intentHint: 'Great for intimate celebrations'
    }
];

const ServicesPage: React.FC<ServicesPageProps> = ({ onCategorySelect, onContactUs, onStartPlanning }) => {
    const [selectedService, setSelectedService] = useState<string | null>(null);

    const scrollToServices = () => {
        document.getElementById('services-grid')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-stone-25">
            {/* Hero - Consistent with Home/Inspiration */}
            <div className="relative text-white py-12 md:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-0 md:min-h-[60vh] flex flex-col justify-center">
                {/* Dark Gradient Background - Same as Home */}
                <div className="absolute inset-0 bg-gradient-to-br from-stone-950 via-purple-950 to-pink-950" />

                {/* Animated Glow Effects */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-fuchsia-600/10 rounded-full blur-[150px]" />

                {/* Subtle Grid Pattern */}
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

                <div className="max-w-7xl mx-auto relative z-10 w-full">
                    <span className="inline-block px-3 py-1 bg-pink-600 rounded-lg text-xs font-medium mb-4">
                        Verified Vendors Only
                    </span>
                    <h1 className="text-3xl md:text-5xl font-display font-bold mb-4 max-w-2xl text-white">
                        Everything You Need for
                        <span className="block bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent">
                            Your Celebration
                        </span>
                    </h1>
                    <p className="text-white/60 text-lg max-w-xl mb-8">
                        Vetted vendors, transparent pricing, and ready to book — all in one place.
                    </p>

                    {/* Primary CTAs */}
                    <div className="flex flex-col sm:flex-row gap-3 mb-10">
                        <button
                            onClick={onStartPlanning}
                            className="flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-500 hover:to-fuchsia-500 text-white px-7 py-4 rounded-xl font-bold text-base transition-all shadow-lg shadow-pink-600/30 hover:shadow-xl hover:shadow-pink-600/40 hover:-translate-y-0.5"
                        >
                            <Sparkles size={18} /> Find Services for My Celebration
                        </button>
                        <button
                            onClick={scrollToServices}
                            className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white px-6 py-4 rounded-xl font-medium text-base hover:bg-white/20 transition-all"
                        >
                            Browse All Services <ChevronDown size={18} />
                        </button>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                            { label: 'Verified Vendors', value: '1,500+', icon: <Shield size={14} /> },
                            { label: 'Happy Celebrations', value: '25,000+', icon: <Sparkles size={14} /> },
                            { label: 'Cities Covered', value: '50+', icon: <MapPin size={14} /> },
                            { label: 'Avg Response', value: '< 2 hrs', icon: <Zap size={14} /> }
                        ].map((stat, idx) => (
                            <div key={idx} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 flex items-center gap-3">
                                <div className="text-pink-400">{stat.icon}</div>
                                <div>
                                    <div className="text-base font-bold text-white">{stat.value}</div>
                                    <div className="text-[10px] font-medium text-white/40">{stat.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Services Grid - Intent-Driven */}
            <div id="services-grid" className="max-w-7xl mx-auto px-4 md:px-8 py-12">
                <div className="text-center mb-10">
                    <h2 className="text-2xl md:text-3xl font-display font-bold text-stone-800 mb-3">
                        What do you need help with?
                    </h2>
                    <p className="text-stone-500 max-w-lg mx-auto text-sm">
                        Choose a service to see verified options and pricing in your city.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {SERVICE_DETAILS.map(service => (
                        <div
                            key={service.id}
                            className="bg-white rounded-2xl overflow-hidden border border-stone-100 hover:border-pink-200 hover:shadow-lg transition-all group cursor-pointer"
                            onClick={() => setSelectedService(selectedService === service.id ? null : service.id)}
                        >
                            <div className="relative h-40 overflow-hidden">
                                <img
                                    src={service.image}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    alt={service.name}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 to-transparent" />

                                {/* Intent Hint Badge - New */}
                                <div className="absolute top-3 left-3">
                                    <span className="bg-pink-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                                        {service.intentHint}
                                    </span>
                                </div>

                                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                                    <div>
                                        <div className="text-white/60 text-[10px] font-medium mb-0.5">
                                            {service.vendorCount}+ vendors
                                        </div>
                                        <h3 className="text-lg font-semibold text-white">{service.name}</h3>
                                    </div>
                                    <div className="flex items-center gap-1 text-amber-400 text-xs font-medium bg-white/20 backdrop-blur-sm px-2 py-1 rounded-lg">
                                        <Star size={10} fill="currentColor" /> {service.avgRating}
                                    </div>
                                </div>
                            </div>

                            <div className="p-5">
                                <p className="text-stone-500 text-sm mb-3">{service.description}</p>

                                {selectedService === service.id && (
                                    <div className="pt-4 border-t border-stone-100 space-y-3 animate-fadeIn">
                                        <p className="text-stone-600 text-sm">{service.longDescription}</p>

                                        <div className="flex items-center gap-1 text-xs text-stone-500">
                                            <IndianRupee size={12} className="text-pink-500" /> {service.priceRange}
                                        </div>

                                        <div className="space-y-1.5">
                                            {service.features.map((feature, idx) => (
                                                <div key={idx} className="flex items-center gap-2 text-xs text-stone-600">
                                                    <CheckCircle2 size={12} className="text-emerald-500" /> {feature}
                                                </div>
                                            ))}
                                        </div>

                                        <button
                                            onClick={(e) => { e.stopPropagation(); onCategorySelect?.(service.name); }}
                                            className="w-full bg-stone-950 text-white py-3 rounded-xl font-semibold text-sm hover:bg-pink-600 transition-all flex items-center justify-center gap-2"
                                        >
                                            Browse {service.name} <ArrowRight size={14} />
                                        </button>
                                    </div>
                                )}

                                {selectedService !== service.id && (
                                    <button className="text-pink-600 text-xs font-medium flex items-center gap-1 group-hover:gap-1.5 transition-all">
                                        View options <ChevronRight size={14} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* "Not Sure?" Bridge Section - High Impact */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 pb-12">
                <div className="bg-gradient-to-br from-stone-100 to-pink-50 rounded-3xl p-8 md:p-12 border border-stone-200/50 relative overflow-hidden">
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-pink-200/30 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-stone-200/50 rounded-full blur-2xl" />

                    <div className="relative z-10 text-center max-w-xl mx-auto">
                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm border border-stone-100">
                            <HelpCircle size={28} className="text-pink-600" />
                        </div>

                        <h2 className="text-2xl md:text-3xl font-display font-bold text-stone-800 mb-3">
                            Not sure which service you need?
                        </h2>
                        <p className="text-stone-500 mb-6">
                            Answer a few questions and we'll recommend the right vendors for your celebration.
                        </p>

                        <button
                            onClick={onStartPlanning}
                            className="inline-flex items-center gap-2 bg-stone-950 text-white px-8 py-4 rounded-xl font-bold text-base hover:bg-pink-600 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                        >
                            Start Guided Planning <ArrowRight size={18} />
                        </button>

                        {/* Reassurance */}
                        <div className="flex items-center justify-center gap-4 mt-5 text-xs text-stone-400">
                            <span className="flex items-center gap-1"><Clock size={12} /> ~2 minutes</span>
                            <span>•</span>
                            <span>No commitment</span>
                            <span>•</span>
                            <span className="flex items-center gap-1"><Shield size={12} /> Verified only</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom CTA Section - Action Focused */}
            <div className="bg-stone-950 py-12 px-4 md:px-8">
                <div className="max-w-3xl mx-auto text-center">
                    <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-3">
                        Ready to Start Planning?
                    </h2>
                    <p className="text-white/50 mb-6 text-sm">
                        Our concierge team can help you find the perfect match for your unique celebration.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <button
                            onClick={onStartPlanning}
                            className="flex items-center gap-2 bg-pink-600 text-white px-6 py-3.5 rounded-xl font-semibold text-sm hover:bg-pink-700 transition-all"
                        >
                            <Sparkles size={16} /> Start My Celebration Plan
                        </button>
                        <button
                            onClick={onContactUs}
                            className="flex items-center gap-2 bg-white/10 text-white px-6 py-3.5 rounded-xl font-medium text-sm hover:bg-white/20 transition-all"
                        >
                            <MessageCircle size={16} /> Chat With Expert
                        </button>
                    </div>

                    {/* Reassurance line */}
                    <p className="text-white/30 text-xs mt-4">
                        Takes ~2 minutes · No commitment · Verified vendors only
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ServicesPage;
