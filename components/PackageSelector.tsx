
import React, { useState, useMemo } from 'react';
import {
    Package as PackageIcon, Check, Plus, Minus, ArrowRight, ArrowLeft,
    Star, Users, IndianRupee, Sparkles, ChevronDown, ChevronUp,
    ShieldCheck, Zap, Edit3, RefreshCw, Clock
} from 'lucide-react';
import { Package, PackageService, CelebrationType, GuestRange, CELEBRATION_LABELS } from '../types';
import { MOCK_PACKAGES, MOCK_VENDORS } from '../constants';
import { usePackages } from '@/hooks/usePackages';
import { toPackage } from '@/lib/mappers';

interface PackageSelectorProps {
    celebrationType: CelebrationType;
    guestRange: GuestRange;
    city?: string;
    onPackageSelect: (packageId: string, customizations: PackageCustomization) => void;
    onBack?: () => void;
}

interface PackageCustomization {
    packageId: string;
    addedServices: PackageService[];
    removedServiceIds: string[];
    totalPrice: number;
}

const PackageSelector: React.FC<PackageSelectorProps> = ({
    celebrationType,
    guestRange,
    city,
    onPackageSelect,
    onBack
}) => {
    const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
    const [expandedPackageId, setExpandedPackageId] = useState<string | null>(null);
    const [customizations, setCustomizations] = useState<Record<string, PackageCustomization>>({});

    const { data: packagesData } = usePackages({ celebration_type: celebrationType });

    // Filter packages by celebration type and guest suitability
    const availablePackages = useMemo(() => {
        if (packagesData?.packages?.length) {
            return packagesData.packages.map(toPackage);
        }
        return MOCK_PACKAGES.filter(pkg =>
            pkg.celebrationType === celebrationType &&
            pkg.guestSuitability.includes(guestRange)
        );
    }, [packagesData, celebrationType, guestRange]);

    // Calculate match score based on guest range and preferences
    const getMatchScore = (pkg: Package): number => {
        let score = 85;
        if (pkg.guestSuitability[0] === guestRange) score += 10;
        if (pkg.isPopular) score += 5;
        return Math.min(score, 99);
    };

    // Calculate live price
    const calculatePrice = (pkg: Package, customization?: PackageCustomization): number => {
        const basePrice = pkg.priceRange.min;
        const addedCost = customization?.addedServices.reduce((sum, s) => sum + (s.price || 0), 0) || 0;
        const removedValue = customization?.removedServiceIds.reduce((sum, id) => {
            const service = pkg.includedServices.find(s => s.id === id);
            return sum + (service?.price || 0) * 0.7; // 70% refund for removed services
        }, 0) || 0;
        return basePrice + addedCost - removedValue;
    };

    // Additional services that can be added
    const additionalServices: PackageService[] = [
        { id: 'add-1', name: 'DJ & Sound System', category: 'Entertainment', included: false, price: 25000 },
        { id: 'add-2', name: 'Photo Booth', category: 'Entertainment', included: false, price: 15000 },
        { id: 'add-3', name: 'Flower Decoration Upgrade', category: 'Decorators', included: false, price: 20000 },
        { id: 'add-4', name: 'Videography', category: 'Photographers', included: false, price: 35000 },
        { id: 'add-5', name: 'Live Band', category: 'Entertainment', included: false, price: 45000 },
    ];

    const toggleService = (packageId: string, service: PackageService, isRemoving: boolean) => {
        setCustomizations(prev => {
            const current = prev[packageId] || {
                packageId,
                addedServices: [],
                removedServiceIds: [],
                totalPrice: 0
            };

            if (isRemoving) {
                const isCurrentlyRemoved = current.removedServiceIds.includes(service.id);
                return {
                    ...prev,
                    [packageId]: {
                        ...current,
                        removedServiceIds: isCurrentlyRemoved
                            ? current.removedServiceIds.filter(id => id !== service.id)
                            : [...current.removedServiceIds, service.id]
                    }
                };
            } else {
                const isCurrentlyAdded = current.addedServices.some(s => s.id === service.id);
                return {
                    ...prev,
                    [packageId]: {
                        ...current,
                        addedServices: isCurrentlyAdded
                            ? current.addedServices.filter(s => s.id !== service.id)
                            : [...current.addedServices, service]
                    }
                };
            }
        });
    };

    const handleSelectPackage = (pkg: Package) => {
        const customization = customizations[pkg.id] || {
            packageId: pkg.id,
            addedServices: [],
            removedServiceIds: [],
            totalPrice: calculatePrice(pkg, customizations[pkg.id])
        };
        customization.totalPrice = calculatePrice(pkg, customization);
        onPackageSelect(pkg.id, customization);
    };

    const formatPrice = (price: number): string => {
        if (price >= 100000) {
            return `₹${(price / 100000).toFixed(1)}L`;
        }
        return `₹${(price / 1000).toFixed(0)}K`;
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans py-8 md:py-16 px-4 md:px-6">
            <div className="max-w-6xl mx-auto">

                {/* Back Button */}
                {onBack && (
                    <div className="mb-6">
                        <button
                            onClick={onBack}
                            className="flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-stone-900 transition-colors w-fit"
                        >
                            <ArrowLeft size={16} /> Back to Dashboard
                        </button>
                    </div>
                )}

                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-pink-50 border border-pink-100 text-pink-600 rounded-full text-[10px] font-bold uppercase tracking-[0.15em] mb-6 shadow-sm">
                        <Sparkles size={12} className="fill-pink-600" />
                        Smart Packages
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-stone-900 mb-4">
                        Curated for Your <span className="text-pink-600">{CELEBRATION_LABELS[celebrationType]}</span>
                    </h1>
                    <p className="text-stone-500 max-w-xl mx-auto font-medium text-sm md:text-base">
                        Packages tailored for {guestRange} guests{city ? ` in ${city}` : ''}. Customize anything to fit your vision.
                    </p>
                </div>

                {/* Package Grid */}
                {availablePackages.length > 0 ? (
                    <div className="space-y-6">
                        {availablePackages.map((pkg, idx) => {
                            const isExpanded = expandedPackageId === pkg.id;
                            const isSelected = selectedPackageId === pkg.id;
                            const customization = customizations[pkg.id];
                            const livePrice = calculatePrice(pkg, customization);
                            const matchScore = getMatchScore(pkg);

                            return (
                                <div
                                    key={pkg.id}
                                    className={`bg-white rounded-2xl overflow-hidden border transition-all duration-300 ${isSelected
                                        ? 'border-pink-400 shadow-xl shadow-pink-100/50 ring-1 ring-pink-200'
                                        : 'border-stone-200 hover:border-stone-300 shadow-sm hover:shadow-md'
                                        }`}
                                >
                                    {/* Package Header */}
                                    <div className="flex flex-col lg:flex-row">
                                        {/* Image */}
                                        <div className="lg:w-[320px] h-52 lg:h-auto relative overflow-hidden flex-shrink-0">
                                            <img
                                                src={pkg.image}
                                                alt={pkg.name}
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-transparent" />

                                            {/* Badges */}
                                            <div className="absolute top-4 left-4 flex flex-col gap-2">
                                                {pkg.isPopular && (
                                                    <div className="bg-pink-600 text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                                                        <Star size={10} className="fill-white" /> Popular
                                                    </div>
                                                )}
                                                <div className="bg-stone-900/80 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                                                    <Zap size={10} className="text-amber-400" /> {matchScore}% Match
                                                </div>
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-grow p-6 lg:p-8">
                                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                                <div className="flex-grow">
                                                    <h3 className="text-xl lg:text-2xl font-bold text-stone-900 mb-1.5 tracking-tight">{pkg.name}</h3>
                                                    <p className="text-stone-500 text-sm mb-4 line-clamp-2 font-medium">{pkg.description}</p>

                                                    {/* Included Services Preview */}
                                                    <div className="flex flex-wrap gap-2 mb-4">
                                                        {pkg.includedServices.slice(0, 4).map(service => (
                                                            <div
                                                                key={service.id}
                                                                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5 ${customization?.removedServiceIds.includes(service.id)
                                                                    ? 'bg-red-50 text-red-400 line-through border border-red-100'
                                                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                                                    }`}
                                                            >
                                                                <Check size={10} /> {service.name}
                                                            </div>
                                                        ))}
                                                        {pkg.includedServices.length > 4 && (
                                                            <div className="px-3 py-1.5 bg-stone-100 rounded-full text-[11px] font-semibold text-stone-500 border border-stone-200">
                                                                +{pkg.includedServices.length - 4} more
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Added services indicator */}
                                                    {customization?.addedServices.length > 0 && (
                                                        <div className="flex flex-wrap gap-2 mb-4">
                                                            {customization.addedServices.map(service => (
                                                                <div
                                                                    key={service.id}
                                                                    className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 flex items-center gap-1.5"
                                                                >
                                                                    <Plus size={10} /> {service.name}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Guest suitability */}
                                                    <div className="flex items-center gap-4 text-stone-400 text-xs font-medium">
                                                        <span className="flex items-center gap-1.5">
                                                            <Users size={14} /> {pkg.guestSuitability.join(', ')} guests
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Price & CTA */}
                                                <div className="lg:text-right lg:min-w-[200px] flex-shrink-0">
                                                    <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-stone-400 mb-1">
                                                        {customization ? 'Live Price' : 'Starting at'}
                                                    </div>
                                                    <div className="text-3xl font-bold tracking-tight text-stone-900 mb-1">
                                                        {formatPrice(livePrice)}
                                                    </div>
                                                    {customization && livePrice !== pkg.priceRange.min && (
                                                        <div className="text-xs text-stone-400 line-through mb-3 font-medium">
                                                            Was {formatPrice(pkg.priceRange.min)}
                                                        </div>
                                                    )}

                                                    <div className="flex flex-col gap-2 mt-4">
                                                        <button
                                                            onClick={() => setExpandedPackageId(isExpanded ? null : pkg.id)}
                                                            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-stone-100 text-stone-700 rounded-xl text-xs font-bold hover:bg-stone-200 transition-all border border-stone-200"
                                                        >
                                                            <Edit3 size={14} />
                                                            {isExpanded ? 'Hide Options' : 'Customize'}
                                                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedPackageId(pkg.id);
                                                                handleSelectPackage(pkg);
                                                            }}
                                                            className="flex items-center justify-center gap-2 px-5 py-3 bg-pink-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-pink-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                                                        >
                                                            Select Package <ArrowRight size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded Customization Panel */}
                                    {isExpanded && (
                                        <div className="border-t border-stone-100 p-6 lg:p-8 bg-stone-50/80">
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                                {/* Included Services */}
                                                <div>
                                                    <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone-400 mb-4 flex items-center gap-2">
                                                        <Check size={14} className="text-emerald-500" />
                                                        Included Services (click to remove)
                                                    </h4>
                                                    <div className="space-y-2">
                                                        {pkg.includedServices.map(service => {
                                                            const isRemoved = customization?.removedServiceIds.includes(service.id);
                                                            return (
                                                                <button
                                                                    key={service.id}
                                                                    onClick={() => toggleService(pkg.id, service, true)}
                                                                    className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${isRemoved
                                                                        ? 'bg-red-50 border-red-200 text-red-400'
                                                                        : 'bg-white border-stone-200 hover:border-pink-200 text-stone-700'
                                                                        }`}
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <div className={`p-2 rounded-lg ${isRemoved ? 'bg-red-100' : 'bg-emerald-50'}`}>
                                                                            {isRemoved ? <Minus size={14} className="text-red-500" /> : <Check size={14} className="text-emerald-500" />}
                                                                        </div>
                                                                        <div className="text-left">
                                                                            <div className={`font-semibold text-sm ${isRemoved ? 'line-through' : ''}`}>{service.name}</div>
                                                                            <div className="text-[10px] text-stone-400 font-medium">{service.category}</div>
                                                                        </div>
                                                                    </div>
                                                                    {service.price && (
                                                                        <div className="text-sm font-bold">
                                                                            {formatPrice(service.price)}
                                                                        </div>
                                                                    )}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Additional Services */}
                                                <div>
                                                    <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-stone-400 mb-4 flex items-center gap-2">
                                                        <Plus size={14} className="text-blue-500" />
                                                        Add More Services
                                                    </h4>
                                                    <div className="space-y-2">
                                                        {additionalServices.map(service => {
                                                            const isAdded = customization?.addedServices.some(s => s.id === service.id);
                                                            return (
                                                                <button
                                                                    key={service.id}
                                                                    onClick={() => toggleService(pkg.id, service, false)}
                                                                    className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${isAdded
                                                                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                                                                        : 'bg-white border-stone-200 hover:border-blue-200 text-stone-700'
                                                                        }`}
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <div className={`p-2 rounded-lg ${isAdded ? 'bg-blue-100' : 'bg-stone-50'}`}>
                                                                            {isAdded ? <Check size={14} className="text-blue-500" /> : <Plus size={14} className="text-stone-400" />}
                                                                        </div>
                                                                        <div className="text-left">
                                                                            <div className="font-semibold text-sm">{service.name}</div>
                                                                            <div className="text-[10px] text-stone-400 font-medium">{service.category}</div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-sm font-bold text-blue-600">
                                                                        +{formatPrice(service.price || 0)}
                                                                    </div>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Price Recalculation Summary */}
                                            <div className="mt-8 p-5 bg-white rounded-xl border border-stone-200 flex flex-col md:flex-row items-center justify-between gap-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-pink-50 rounded-xl text-pink-600">
                                                        <RefreshCw size={20} />
                                                    </div>
                                                    <div>
                                                        <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-stone-400">Live Price Updated</div>
                                                        <div className="text-sm text-stone-600 font-medium">
                                                            {customization?.addedServices.length || 0} added, {customization?.removedServiceIds.length || 0} removed
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-3xl font-bold tracking-tight text-pink-600">{formatPrice(livePrice)}</div>
                                                    {livePrice !== pkg.priceRange.min && (
                                                        <div className="text-xs text-stone-400 font-medium">
                                                            {livePrice > pkg.priceRange.min ? '+' : ''}{formatPrice(livePrice - pkg.priceRange.min)} from base
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    /* No packages available */
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-stone-300">
                        <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <PackageIcon size={32} className="text-stone-300" />
                        </div>
                        <h3 className="text-xl font-bold text-stone-900 mb-2">No packages available</h3>
                        <p className="text-stone-500 max-w-sm mx-auto mb-8 font-medium">
                            We're curating packages for {CELEBRATION_LABELS[celebrationType]} with {guestRange} guests. Check back soon!
                        </p>
                        {onBack && (
                            <button
                                onClick={onBack}
                                className="text-pink-600 font-bold text-sm hover:underline"
                            >
                                ← Try different options
                            </button>
                        )}
                    </div>
                )}

                {/* Trust indicators */}
                <div className="mt-12 flex flex-wrap justify-center gap-6 text-stone-400 text-[10px] font-bold uppercase tracking-[0.1em]">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={14} className="text-emerald-500" />
                        All vendors verified
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock size={14} className="text-blue-500" />
                        Instant availability check
                    </div>
                    <div className="flex items-center gap-2">
                        <IndianRupee size={14} className="text-pink-500" />
                        Best price guarantee
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PackageSelector;
