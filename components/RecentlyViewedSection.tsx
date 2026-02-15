import React, { useMemo } from 'react';
import {
    Clock, Star, MapPin, ChevronRight, Heart,
    GitCompare, X, Trash2
} from 'lucide-react';
import { MOCK_VENDORS } from '../constants';
import { getRecentlyViewedVendorIds, clearRecentlyViewed } from '../services/sessionPersistence';
import { Vendor } from '../types';

interface RecentlyViewedSectionProps {
    onVendorSelect: (vendorId: string) => void;
    favorites: string[];
    onToggleFavorite: (vendorId: string) => void;
    compareIds: string[];
    onToggleCompare: (vendorId: string) => void;
}

const RecentlyViewedSection: React.FC<RecentlyViewedSectionProps> = ({
    onVendorSelect,
    favorites,
    onToggleFavorite,
    compareIds,
    onToggleCompare
}) => {
    const recentlyViewedVendorIds = getRecentlyViewedVendorIds();

    // Get vendor details for recently viewed
    const recentVendors = useMemo(() => {
        return recentlyViewedVendorIds
            .map(id => MOCK_VENDORS.find(v => v.id === id))
            .filter((v): v is Vendor => v !== undefined)
            .slice(0, 6); // Show max 6
    }, [recentlyViewedVendorIds]);

    const [showSection, setShowSection] = React.useState(true);

    // Don't render if no recently viewed vendors
    if (recentVendors.length === 0 || !showSection) {
        return null;
    }

    const handleClearHistory = () => {
        clearRecentlyViewed();
        setShowSection(false);
    };

    return (
        <section className="py-10 bg-stone-50">
            <div className="max-w-7xl mx-auto px-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                            <Clock size={20} className="text-purple-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-stone-800">Recently Viewed</h2>
                            <p className="text-sm text-stone-500">Continue exploring where you left off</p>
                        </div>
                    </div>
                    <button
                        onClick={handleClearHistory}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                        <Trash2 size={14} />
                        Clear History
                    </button>
                </div>

                {/* Scrollable Cards */}
                <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-hide">
                    {recentVendors.map((vendor) => {
                        const isFavorite = favorites.includes(vendor.id);
                        const isComparing = compareIds.includes(vendor.id);

                        return (
                            <div
                                key={vendor.id}
                                className="flex-shrink-0 w-72 bg-white rounded-2xl border border-stone-100 overflow-hidden group hover:shadow-lg transition-all cursor-pointer"
                                onClick={() => onVendorSelect(vendor.id)}
                            >
                                {/* Image */}
                                <div className="relative h-36 overflow-hidden">
                                    <img
                                        src={vendor.image}
                                        alt={vendor.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    {/* Quick Actions */}
                                    <div className="absolute top-2 right-2 flex gap-2">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); onToggleFavorite(vendor.id); }}
                                            className={`p-2 rounded-full backdrop-blur-sm transition-colors ${isFavorite ? 'bg-pink-500 text-white' : 'bg-white/80 text-stone-600 hover:bg-white'
                                                }`}
                                        >
                                            <Heart size={14} className={isFavorite ? 'fill-current' : ''} />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); onToggleCompare(vendor.id); }}
                                            className={`p-2 rounded-full backdrop-blur-sm transition-colors ${isComparing ? 'bg-blue-500 text-white' : 'bg-white/80 text-stone-600 hover:bg-white'
                                                }`}
                                        >
                                            <GitCompare size={14} />
                                        </button>
                                    </div>
                                    {/* Category Badge */}
                                    <div className="absolute bottom-2 left-2">
                                        <span className="px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg text-xs font-medium text-white">
                                            {vendor.category}
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-4">
                                    <h3 className="font-semibold text-stone-800 mb-1 truncate group-hover:text-pink-600 transition-colors">
                                        {vendor.name}
                                    </h3>
                                    <div className="flex items-center gap-3 text-sm text-stone-500 mb-2">
                                        <div className="flex items-center gap-1">
                                            <Star size={12} className="text-amber-500 fill-amber-500" />
                                            <span className="font-medium text-stone-700">{vendor.rating}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <MapPin size={12} />
                                            <span className="truncate">{vendor.city}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-pink-600 font-semibold text-sm">{vendor.price}</span>
                                        <ChevronRight size={16} className="text-stone-400 group-hover:text-pink-600 group-hover:translate-x-1 transition-all" />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default RecentlyViewedSection;
