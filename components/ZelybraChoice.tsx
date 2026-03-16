
import React, { useMemo } from 'react';
import { Star, Sparkles, ArrowRight, BadgeCheck, MapPin, Crown } from 'lucide-react';
import { Vendor } from '../types';
import { MOCK_VENDORS } from '../constants';
import { useVendors } from '@/hooks/useVendors';
import { toVendor } from '@/lib/mappers';

interface ZelybraChoiceProps {
    onVendorSelect: (vendorId: string) => void;
    onViewAll?: () => void;
}

const ZelybraChoice: React.FC<ZelybraChoiceProps> = ({ onVendorSelect, onViewAll }) => {
    const { data: featuredData } = useVendors({ is_featured: true, limit: 6 });

    // Get featured vendors sorted by rank
    const featuredVendors = useMemo(() => {
        if (featuredData?.vendors?.length) {
            return featuredData.vendors.map(toVendor)
                .sort((a, b) => (a.featuredRank || 999) - (b.featuredRank || 999));
        }
        return MOCK_VENDORS
            .filter(v => v.isFeatured)
            .sort((a, b) => (a.featuredRank || 999) - (b.featuredRank || 999));
    }, [featuredData]);

    // Format price to show starting from
    const formatPrice = (price: string) => {
        const match = price.match(/₹[\d,]+/);
        return match ? `From ${match[0]}` : price;
    };

    if (featuredVendors.length === 0) return null;

    return (
        <section className="py-6 md:py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-amber-50/50 via-white to-white">
            <div className="max-w-7xl mx-auto">
                {/* Section Header */}
                <div className="flex items-center justify-between mb-4 md:mb-8">
                    <div className="flex items-center gap-3">
                        {/* Premium Icon */}
                        <div className="relative">
                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-200">
                                <Crown size={20} className="text-white md:hidden" />
                                <Crown size={24} className="text-white hidden md:block" />
                            </div>
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-pink-500 rounded-full flex items-center justify-center">
                                <Sparkles size={10} className="text-white" />
                            </div>
                        </div>
                        <div>
                            <h2 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-stone-800">
                                Zelybra Choice
                            </h2>
                            <p className="text-stone-500 text-xs md:text-sm mt-0.5 hidden sm:block">
                                Handpicked premium vendors, trusted by 10,000+ celebrations
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onViewAll}
                        className="hidden md:flex items-center gap-2 text-amber-600 font-semibold hover:text-amber-700 transition group"
                    >
                        View All
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

                {/* Featured Vendors - Horizontal Scroll on Mobile, Grid on Desktop */}
                <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-5 overflow-x-auto md:overflow-visible pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
                    {featuredVendors.map((vendor, index) => (
                        <div
                            key={vendor.id}
                            onClick={() => onVendorSelect(vendor.id)}
                            className="flex-shrink-0 w-64 md:w-auto group cursor-pointer bg-white rounded-2xl overflow-hidden border border-stone-100 hover:border-amber-200 shadow-sm hover:shadow-xl hover:shadow-amber-100/50 transition-all duration-300 hover:-translate-y-1 relative"
                        >
                            {/* Featured Badge */}
                            <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
                                <Crown size={10} />
                                <span>Featured</span>
                            </div>

                            {/* Vendor Image */}
                            <div className="relative h-44 overflow-hidden">
                                <img
                                    src={vendor.image}
                                    alt={vendor.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                {/* Gradient Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                                {/* Rating Badge */}
                                <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1 shadow-sm">
                                    <Star size={12} className="text-amber-400 fill-amber-400" />
                                    <span className="text-xs font-bold text-stone-800">{vendor.rating}</span>
                                </div>

                                {/* City Badge */}
                                <div className="absolute bottom-3 left-3 flex items-center gap-1 text-white text-xs font-medium">
                                    <MapPin size={12} />
                                    <span>{vendor.city}</span>
                                </div>
                            </div>

                            {/* Vendor Info */}
                            <div className="p-4">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <h3 className="font-semibold text-stone-800 group-hover:text-amber-600 transition-colors line-clamp-1 text-sm">
                                        {vendor.name}
                                    </h3>
                                    {vendor.isVerified && (
                                        <BadgeCheck size={16} className="text-emerald-500 flex-shrink-0" />
                                    )}
                                </div>

                                <p className="text-xs text-stone-500 mb-3">{vendor.category}</p>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-pink-600">
                                        {formatPrice(vendor.price)}
                                    </span>
                                    <span className="text-[10px] text-stone-400">
                                        {vendor.reviewsCount} reviews
                                    </span>
                                </div>

                                {/* Trust Tier */}
                                {vendor.trustTier === 'Curated' && (
                                    <div className="mt-3 pt-3 border-t border-stone-100">
                                        <div className="flex items-center gap-1.5 text-[10px] text-amber-600 font-medium">
                                            <Sparkles size={10} />
                                            <span>Zelybra Curated</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Premium Glow Effect on Hover */}
                            <div className="absolute inset-0 rounded-2xl ring-2 ring-amber-400/0 group-hover:ring-amber-400/30 transition-all duration-300 pointer-events-none" />
                        </div>
                    ))}
                </div>

                {/* Mobile View All Button */}
                <div className="mt-6 flex justify-center md:hidden">
                    <button
                        onClick={onViewAll}
                        className="flex items-center gap-2 bg-amber-500 text-white font-semibold px-6 py-3 rounded-xl hover:bg-amber-600 transition shadow-lg shadow-amber-200"
                    >
                        View All Featured Vendors
                        <ArrowRight size={18} />
                    </button>
                </div>

                {/* Trust Indicators */}
                <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs text-stone-500">
                    <div className="flex items-center gap-1.5 bg-stone-50 px-3 py-1.5 rounded-full">
                        <BadgeCheck size={14} className="text-emerald-500" />
                        <span>All vendors verified</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-stone-50 px-3 py-1.5 rounded-full">
                        <Star size={14} className="text-amber-400 fill-amber-400" />
                        <span>4.5+ avg rating</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-stone-50 px-3 py-1.5 rounded-full">
                        <Crown size={14} className="text-amber-500" />
                        <span>Premium partners</span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ZelybraChoice;
