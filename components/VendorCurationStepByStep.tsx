
import React, { useState, useMemo } from 'react';
import {
    Check, ChevronRight, ChevronLeft, Star, MapPin, ShieldCheck,
    Sparkles, Package as PackageIcon, Users, Clock, ArrowRight,
    IndianRupee, Zap, Crown
} from 'lucide-react';
import { Package, PackageService, Vendor, CelebrationType, CELEBRATION_LABELS } from '../types';
import { MOCK_PACKAGES, MOCK_VENDORS } from '../constants';
import { useVendors } from '@/hooks/useVendors';
import { usePackages } from '@/hooks/usePackages';
import { toVendor, toPackage } from '@/lib/mappers';

interface VendorCurationStepByStepProps {
    packageId: string;
    customizations: {
        addedServices: PackageService[];
        removedServiceIds: string[];
        totalPrice: number;
    };
    celebrationType: CelebrationType;
    city?: string;
    onComplete: (vendorSelections: Record<string, string>) => void;
    onBack: () => void;
    onAutoSelectAll?: (autoSelections: Record<string, string>) => void; // New: triggers hybrid flow
}

const VendorCurationStepByStep: React.FC<VendorCurationStepByStepProps> = ({
    packageId,
    customizations,
    celebrationType,
    city,
    onComplete,
    onBack,
    onAutoSelectAll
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

    // Get all services that need vendors (included + added, minus removed)
    const servicesNeedingVendors = useMemo(() => {
        if (!selectedPackage) return [];

        const included = selectedPackage.includedServices.filter(
            s => !customizations.removedServiceIds.includes(s.id)
        );
        const added = customizations.addedServices;
        return [...included, ...added];
    }, [selectedPackage, customizations]);

    // Get unique categories from services
    const categories = useMemo(() => {
        return [...new Set(servicesNeedingVendors.map(s => s.category))];
    }, [servicesNeedingVendors]);

    // Current step state
    const [currentStep, setCurrentStep] = useState(0);
    const [vendorSelections, setVendorSelections] = useState<Record<string, string>>({});

    // Get current category
    const currentCategory = categories[currentStep];

    // Get vendors for current category
    const availableVendors = useMemo(() => {
        const base = vendorsData?.vendors?.length
            ? vendorsData.vendors.map(toVendor)
            : MOCK_VENDORS;
        return base.filter(v => {
            const matchesCategory = v.category === currentCategory;
            return matchesCategory;
        }).sort((a, b) => (b.valueScore || 0) - (a.valueScore || 0));
    }, [vendorsData, currentCategory]);

    // Best match vendor
    const bestMatch = availableVendors[0];

    // Handle vendor selection
    const handleSelectVendor = (vendorId: string) => {
        setVendorSelections(prev => ({
            ...prev,
            [currentCategory]: vendorId
        }));
    };

    // Handle next step
    const handleNext = () => {
        if (currentStep < categories.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            // Complete the curation
            onComplete(vendorSelections);
        }
    };

    // Handle previous step
    const handlePrev = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        } else {
            onBack();
        }
    };

    // Auto-select best vendors
    const handleAutoSelect = () => {
        const autoSelections: Record<string, string> = {};
        const allVendors = vendorsData?.vendors?.length ? vendorsData.vendors.map(toVendor) : MOCK_VENDORS;
        categories.forEach(cat => {
            const vendors = allVendors.filter(v => v.category === cat);
            if (vendors.length > 0) {
                const best = vendors.sort((a, b) => (b.valueScore || 0) - (a.valueScore || 0))[0];
                autoSelections[cat] = best.id;
            }
        });
        setVendorSelections(autoSelections);

        // If hybrid flow callback provided, navigate to combined view with selections
        if (onAutoSelectAll) {
            onAutoSelectAll(autoSelections);
        } else {
            onComplete(autoSelections);
        }
    };

    const selectedVendorId = vendorSelections[currentCategory];
    const isCurrentStepComplete = !!selectedVendorId;
    const isLastStep = currentStep === categories.length - 1;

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
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6 mb-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center">
                            <PackageIcon className="text-pink-600" size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-display font-bold text-stone-800">
                                {selectedPackage.name}
                            </h1>
                            <p className="text-stone-500 text-sm">
                                {CELEBRATION_LABELS[celebrationType]} • {formatPrice(customizations.totalPrice)}
                            </p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-medium text-stone-600">
                                Choose vendors for your package
                            </span>
                            <span className="text-stone-400">
                                Step {currentStep + 1} of {categories.length}
                            </span>
                        </div>
                        <div className="flex gap-2">
                            {categories.map((cat, idx) => (
                                <div
                                    key={cat}
                                    className={`flex-1 h-2 rounded-full transition-all ${idx < currentStep ? 'bg-emerald-500' :
                                        idx === currentStep ? 'bg-pink-500' :
                                            'bg-stone-200'
                                        }`}
                                />
                            ))}
                        </div>
                        {/* Category Pills */}
                        <div className="flex flex-wrap gap-2 mt-3">
                            {categories.map((cat, idx) => (
                                <div
                                    key={cat}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${idx < currentStep ? 'bg-emerald-100 text-emerald-700' :
                                        idx === currentStep ? 'bg-pink-100 text-pink-700 ring-2 ring-pink-300' :
                                            'bg-stone-100 text-stone-500'
                                        }`}
                                >
                                    {idx < currentStep && <Check size={12} />}
                                    {vendorSelections[cat] ? (
                                        MOCK_VENDORS.find(v => v.id === vendorSelections[cat])?.name.split(' ')[0] || cat
                                    ) : cat}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Current Step */}
                <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
                    {/* Step Header */}
                    <div className="px-6 py-4 border-b border-stone-100 bg-stone-50">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-stone-800">
                                    Choose Your {currentCategory}
                                </h2>
                                <p className="text-sm text-stone-500">
                                    Select a vendor for this service category
                                </p>
                            </div>
                            <button
                                onClick={handleAutoSelect}
                                className="flex items-center gap-2 px-4 py-2 bg-pink-50 text-pink-600 rounded-lg text-sm font-medium hover:bg-pink-100 transition-all"
                            >
                                <Zap size={14} />
                                Let Zelybra Choose All
                            </button>
                        </div>
                    </div>

                    {/* Vendor Grid */}
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {availableVendors.map((vendor, idx) => {
                                const isSelected = selectedVendorId === vendor.id;
                                const isBestMatch = vendor.id === bestMatch?.id;

                                return (
                                    <div
                                        key={vendor.id}
                                        onClick={() => handleSelectVendor(vendor.id)}
                                        className={`relative rounded-xl border-2 overflow-hidden cursor-pointer transition-all hover:shadow-lg ${isSelected
                                            ? 'border-pink-500 ring-4 ring-pink-100 shadow-lg'
                                            : 'border-stone-200 hover:border-pink-200'
                                            }`}
                                    >
                                        {/* Badges */}
                                        <div className="absolute top-3 left-3 z-10 flex gap-2">
                                            {isBestMatch && (
                                                <div className="flex items-center gap-1 bg-emerald-500 text-white px-2.5 py-1 rounded-full text-[10px] font-bold uppercase">
                                                    <Crown size={10} /> Best Match
                                                </div>
                                            )}
                                            {vendor.trustTier === 'Curated' && (
                                                <div className="flex items-center gap-1 bg-amber-500 text-white px-2 py-1 rounded-full text-[10px] font-bold uppercase">
                                                    <Star size={10} fill="white" /> Premium
                                                </div>
                                            )}
                                        </div>

                                        {/* Selection Check */}
                                        {isSelected && (
                                            <div className="absolute top-3 right-3 z-10 w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
                                                <Check size={14} className="text-white" />
                                            </div>
                                        )}

                                        {/* Image */}
                                        <div className="h-32 overflow-hidden">
                                            <img
                                                src={vendor.image}
                                                alt={vendor.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        {/* Content */}
                                        <div className="p-4">
                                            <h3 className="font-semibold text-stone-800 mb-1">{vendor.name}</h3>
                                            <div className="flex items-center gap-2 text-sm text-stone-500 mb-2">
                                                <MapPin size={12} />
                                                <span>{vendor.city}</span>
                                                <span className="text-stone-300">•</span>
                                                <Star size={12} className="text-amber-400" fill="currentColor" />
                                                <span>{vendor.rating}</span>
                                                <span className="text-stone-300">({vendor.reviewsCount})</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-semibold text-pink-600">{vendor.price}</span>
                                                <div className="flex items-center gap-1 text-emerald-600 text-xs">
                                                    <ShieldCheck size={12} />
                                                    <span>Verified</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {availableVendors.length === 0 && (
                            <div className="text-center py-12 text-stone-500">
                                <p>No vendors available for this category in your area.</p>
                                <button
                                    onClick={handleNext}
                                    className="mt-4 text-pink-600 font-medium hover:underline"
                                >
                                    Skip this step
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Navigation */}
                    <div className="px-6 py-4 border-t border-stone-100 bg-stone-50 flex items-center justify-between">
                        <button
                            onClick={handlePrev}
                            className="flex items-center gap-2 px-4 py-2.5 text-stone-600 hover:text-stone-800 transition-colors"
                        >
                            <ChevronLeft size={18} />
                            <span>{currentStep === 0 ? 'Back to Package' : 'Previous'}</span>
                        </button>

                        <button
                            onClick={handleNext}
                            disabled={!isCurrentStepComplete && availableVendors.length > 0}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition-all ${isCurrentStepComplete
                                ? 'bg-pink-600 text-white hover:bg-pink-700 shadow-lg'
                                : 'bg-pink-100 text-pink-300 cursor-not-allowed'
                                }`}
                        >
                            <span>{isLastStep ? 'Continue to Booking' : 'Next Service'}</span>
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VendorCurationStepByStep;
