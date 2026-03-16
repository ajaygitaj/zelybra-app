
import React, { useState, useMemo } from 'react';
import {
    Check, ChevronDown, ChevronRight, Star, MapPin, ShieldCheck,
    Sparkles, Package as PackageIcon, Users, Clock, ArrowRight,
    IndianRupee, Zap, Crown, ChevronLeft
} from 'lucide-react';
import { Package, PackageService, Vendor, CelebrationType, CELEBRATION_LABELS } from '../types';
import { MOCK_PACKAGES, MOCK_VENDORS } from '../constants';
import { useVendors } from '@/hooks/useVendors';
import { usePackages } from '@/hooks/usePackages';
import { toVendor, toPackage } from '@/lib/mappers';

interface VendorCurationCombinedProps {
    packageId: string;
    customizations: {
        addedServices: PackageService[];
        removedServiceIds: string[];
        totalPrice: number;
    };
    celebrationType: CelebrationType;
    city?: string;
    initialSelections?: Record<string, string>; // Pre-filled selections from hybrid flow
    onComplete: (vendorSelections: Record<string, string>) => void;
    onBack: () => void;
}

const VendorCurationCombined: React.FC<VendorCurationCombinedProps> = ({
    packageId,
    customizations,
    celebrationType,
    city,
    initialSelections,
    onComplete,
    onBack
}) => {
    const { data: packagesData } = usePackages({});
    const { data: vendorsData } = useVendors({ city: city || undefined, limit: 100 });

    // Get the selected package
    const selectedPackage = useMemo(() => {
        if (packagesData?.packages?.length) {
            const found = packagesData.packages.find(p => p.id === packageId);
            if (found) return toPackage(found);
        }
        return MOCK_PACKAGES.find(p => p.id === packageId);
    }, [packagesData, packageId]);

    // Get all services that need vendors
    const servicesNeedingVendors = useMemo(() => {
        if (!selectedPackage) return [];

        const included = selectedPackage.includedServices.filter(
            s => !customizations.removedServiceIds.includes(s.id)
        );
        const added = customizations.addedServices;
        return [...included, ...added];
    }, [selectedPackage, customizations]);

    // Get unique categories
    const categories = useMemo(() => {
        return [...new Set(servicesNeedingVendors.map(s => s.category))];
    }, [servicesNeedingVendors]);

    // Vendor selections and dropdown states - initialize with any pre-filled selections
    const [vendorSelections, setVendorSelections] = useState<Record<string, string>>(initialSelections || {});
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);

    // Get vendors for a category
    const getVendorsForCategory = (category: string) => {
        const base = vendorsData?.vendors?.length ? vendorsData.vendors.map(toVendor) : MOCK_VENDORS;
        return base.filter(v => v.category === category)
            .sort((a, b) => (b.valueScore || 0) - (a.valueScore || 0));
    };

    // Get best match for a category
    const getBestMatch = (category: string) => {
        const vendors = getVendorsForCategory(category);
        return vendors[0];
    };

    // Handle vendor selection
    const handleSelectVendor = (category: string, vendorId: string) => {
        setVendorSelections(prev => ({
            ...prev,
            [category]: vendorId
        }));
        setOpenDropdown(null);
    };

    // Auto-select all best matches
    const handleAutoSelectAll = () => {
        const autoSelections: Record<string, string> = {};
        categories.forEach(cat => {
            const best = getBestMatch(cat);
            if (best) {
                autoSelections[cat] = best.id;
            }
        });
        setVendorSelections(autoSelections);
    };

    // Check if all categories have vendors selected
    const allSelected = categories.every(cat => vendorSelections[cat]);
    const selectedCount = Object.keys(vendorSelections).length;

    // Handle proceed
    const handleProceed = () => {
        if (allSelected) {
            onComplete(vendorSelections);
        }
    };

    // Format price helper
    const formatPrice = (price: number) => {
        if (price >= 100000) {
            return `₹${(price / 100000).toFixed(1)}L`;
        }
        return `₹${(price / 1000).toFixed(0)}K`;
    };

    if (!selectedPackage) {
        return <div className="p-8 text-center text-stone-500">Package not found</div>;
    }

    return (
        <div className="min-h-screen bg-stone-50 py-8 px-4">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <button
                        onClick={onBack}
                        className="p-2 rounded-lg hover:bg-white text-stone-500 hover:text-stone-800 transition-all"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div className="flex-grow">
                        <h1 className="text-2xl font-display font-bold text-stone-800">
                            Choose Your Vendors
                        </h1>
                        <p className="text-stone-500 text-sm">
                            Select a vendor for each service in your package
                        </p>
                    </div>
                </div>

                {/* Package Summary Card */}
                <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl p-6 mb-6 text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                            <PackageIcon size={28} />
                        </div>
                        <div className="flex-grow">
                            <h2 className="text-xl font-bold">{selectedPackage.name}</h2>
                            <p className="text-pink-100 text-sm">
                                {CELEBRATION_LABELS[celebrationType]} • {categories.length} services
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-2xl font-bold">{formatPrice(customizations.totalPrice)}</div>
                            <div className="text-pink-100 text-xs">Total Package</div>
                        </div>
                    </div>
                </div>

                {/* Auto-select Banner */}
                <div className="bg-white rounded-xl border border-stone-100 shadow-sm p-4 mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <Zap className="text-emerald-600" size={20} />
                        </div>
                        <div>
                            <div className="font-semibold text-stone-800">Let Zelybra Choose</div>
                            <div className="text-sm text-stone-500">Auto-select best-rated vendors for all services</div>
                        </div>
                    </div>
                    <button
                        onClick={handleAutoSelectAll}
                        className="px-4 py-2 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 transition-all text-sm"
                    >
                        Auto-Select All
                    </button>
                </div>

                {/* Vendor Selection List */}
                <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b border-stone-100 bg-stone-50">
                        <div className="flex items-center justify-between">
                            <span className="font-semibold text-stone-800">Select Vendors</span>
                            <span className="text-sm text-stone-500">
                                {selectedCount} of {categories.length} selected
                            </span>
                        </div>
                    </div>

                    <div className="divide-y divide-stone-100">
                        {categories.map((category) => {
                            const vendors = getVendorsForCategory(category);
                            const bestMatch = vendors[0];
                            const selectedVendorId = vendorSelections[category];
                            const selectedVendor = vendors.find(v => v.id === selectedVendorId);
                            const isOpen = openDropdown === category;

                            return (
                                <div key={category} className="relative">
                                    {/* Category Row */}
                                    <div
                                        onClick={() => setOpenDropdown(isOpen ? null : category)}
                                        className={`px-6 py-4 flex items-center gap-4 cursor-pointer hover:bg-stone-50 transition-all ${selectedVendor ? 'bg-pink-50/50' : ''
                                            }`}
                                    >
                                        {/* Status Icon */}
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${selectedVendor ? 'bg-pink-500 text-white' : 'bg-stone-200 text-stone-400'
                                            }`}>
                                            {selectedVendor ? <Check size={16} /> : <span className="text-xs font-bold">?</span>}
                                        </div>

                                        {/* Category Info */}
                                        <div className="flex-grow">
                                            <div className="text-xs font-semibold text-pink-600 uppercase tracking-wide mb-0.5">
                                                {category}
                                            </div>
                                            {selectedVendor ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-stone-800">{selectedVendor.name}</span>
                                                    <span className="text-stone-400">•</span>
                                                    <Star size={12} className="text-amber-400" fill="currentColor" />
                                                    <span className="text-sm text-stone-500">{selectedVendor.rating}</span>
                                                </div>
                                            ) : (
                                                <div className="text-stone-500 text-sm">
                                                    Click to select • Best: {bestMatch?.name}
                                                </div>
                                            )}
                                        </div>

                                        {/* Best Match Badge */}
                                        {selectedVendor && selectedVendor.id === bestMatch?.id && (
                                            <div className="flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-xs font-medium">
                                                <Crown size={12} />
                                                Best Match
                                            </div>
                                        )}

                                        {/* Dropdown Arrow */}
                                        <ChevronDown
                                            size={18}
                                            className={`text-stone-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                                        />
                                    </div>

                                    {/* Dropdown */}
                                    {isOpen && (
                                        <div className="px-6 pb-4">
                                            <div className="bg-stone-50 rounded-xl p-3 space-y-2 max-h-64 overflow-y-auto">
                                                {vendors.map((vendor, idx) => {
                                                    const isSelected = selectedVendorId === vendor.id;
                                                    const isBest = idx === 0;

                                                    return (
                                                        <div
                                                            key={vendor.id}
                                                            onClick={() => handleSelectVendor(category, vendor.id)}
                                                            className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${isSelected
                                                                ? 'bg-pink-100 border-2 border-pink-500'
                                                                : 'bg-white hover:bg-pink-50 border-2 border-transparent'
                                                                }`}
                                                        >
                                                            <img
                                                                src={vendor.image}
                                                                alt={vendor.name}
                                                                className="w-12 h-12 rounded-lg object-cover"
                                                            />
                                                            <div className="flex-grow min-w-0">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-medium text-stone-800 truncate">{vendor.name}</span>
                                                                    {isBest && (
                                                                        <span className="flex-shrink-0 bg-emerald-500 text-white text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">
                                                                            Best
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="flex items-center gap-2 text-xs text-stone-500">
                                                                    <MapPin size={10} />
                                                                    <span>{vendor.city}</span>
                                                                    <span>•</span>
                                                                    <Star size={10} className="text-amber-400" fill="currentColor" />
                                                                    <span>{vendor.rating}</span>
                                                                    <span>•</span>
                                                                    <span className="text-pink-600 font-medium">{vendor.price}</span>
                                                                </div>
                                                            </div>
                                                            {isSelected && (
                                                                <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
                                                                    <Check size={14} className="text-white" />
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 px-4 py-2.5 text-stone-600 hover:text-stone-800 transition-colors"
                    >
                        <ChevronLeft size={18} />
                        <span>Back to Package</span>
                    </button>

                    <button
                        onClick={handleProceed}
                        disabled={!allSelected}
                        className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-base transition-all ${allSelected
                            ? 'bg-pink-600 text-white hover:bg-pink-700 shadow-lg shadow-pink-200'
                            : 'bg-pink-100 text-pink-300 cursor-not-allowed'
                            }`}
                    >
                        <span>Continue to Booking</span>
                        <ArrowRight size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VendorCurationCombined;
