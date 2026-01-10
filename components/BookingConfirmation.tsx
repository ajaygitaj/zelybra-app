
import React, { useState, useMemo } from 'react';
import {
    Check, Calendar, User, Phone, Mail, MapPin, Star, ShieldCheck,
    Package as PackageIcon, ArrowRight, IndianRupee, Clock, Heart,
    Sparkles, ChevronLeft
} from 'lucide-react';
import { Vendor, Package, CelebrationType, CELEBRATION_LABELS } from '../types';
import { MOCK_PACKAGES, MOCK_VENDORS } from '../constants';

interface BookingConfirmationProps {
    packageId: string;
    customizations: {
        addedServices: any[];
        removedServiceIds: string[];
        totalPrice: number;
    };
    vendorSelections: Record<string, string>; // category -> vendorId
    celebrationType: CelebrationType;
    city?: string;
    onConfirm: (bookingData: any) => void;
    onBack: () => void;
}

const BookingConfirmation: React.FC<BookingConfirmationProps> = ({
    packageId,
    customizations,
    vendorSelections,
    celebrationType,
    city,
    onConfirm,
    onBack
}) => {
    const [eventDate, setEventDate] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Get the selected package
    const selectedPackage = useMemo(() => {
        return MOCK_PACKAGES.find(p => p.id === packageId);
    }, [packageId]);

    // Get selected vendors
    const selectedVendors = useMemo(() => {
        const vendors: { category: string; vendor: Vendor }[] = [];
        Object.entries(vendorSelections).forEach(([category, vendorId]) => {
            const vendor = MOCK_VENDORS.find(v => v.id === vendorId);
            if (vendor) {
                vendors.push({ category, vendor });
            }
        });
        return vendors;
    }, [vendorSelections]);

    // Calculate token amount (10% of total)
    const tokenAmount = Math.round(customizations.totalPrice * 0.1);

    // Format price helper
    const formatPrice = (price: number) => {
        if (price >= 100000) {
            return `₹${(price / 100000).toFixed(1)}L`;
        }
        return `₹${(price / 1000).toFixed(0)}K`;
    };

    // Handle form submission
    const handleSubmit = async () => {
        if (!eventDate || !name || !phone) return;

        setIsSubmitting(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        const bookingData = {
            packageId,
            customizations,
            vendorSelections,
            celebrationType,
            city,
            eventDate,
            contactInfo: { name, phone, email },
            totalAmount: customizations.totalPrice,
            tokenAmount,
            createdAt: new Date().toISOString()
        };

        onConfirm(bookingData);
    };

    const isFormValid = eventDate && name && phone.length >= 10;

    if (!selectedPackage) {
        return <div className="p-8 text-center text-stone-500">Package not found</div>;
    }

    return (
        <div className="min-h-screen bg-stone-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <button
                        onClick={onBack}
                        className="p-2 rounded-lg hover:bg-white text-stone-500 hover:text-stone-800 transition-all"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-display font-bold text-stone-800">
                            Confirm Your Booking
                        </h1>
                        <p className="text-stone-500 text-sm">
                            Review your selections and complete your booking
                        </p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Package Summary */}
                        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
                            <div className="flex items-center gap-4 mb-4">
                                <img
                                    src={selectedPackage.image}
                                    alt={selectedPackage.name}
                                    className="w-20 h-20 rounded-xl object-cover"
                                />
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="bg-pink-100 text-pink-600 text-xs font-bold px-2 py-0.5 rounded-full uppercase">
                                            {CELEBRATION_LABELS[celebrationType]}
                                        </span>
                                    </div>
                                    <h2 className="text-lg font-semibold text-stone-800">{selectedPackage.name}</h2>
                                    <p className="text-stone-500 text-sm">{selectedPackage.description}</p>
                                </div>
                            </div>
                        </div>

                        {/* Selected Vendors */}
                        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                                <Heart className="text-pink-500" size={20} />
                                Your Selected Vendors
                            </h3>
                            <div className="space-y-3">
                                {selectedVendors.map(({ category, vendor }) => (
                                    <div
                                        key={vendor.id}
                                        className="flex items-center gap-4 p-4 bg-stone-50 rounded-xl"
                                    >
                                        <img
                                            src={vendor.image}
                                            alt={vendor.name}
                                            className="w-14 h-14 rounded-lg object-cover"
                                        />
                                        <div className="flex-grow">
                                            <div className="text-xs font-medium text-pink-600 uppercase mb-0.5">
                                                {category}
                                            </div>
                                            <h4 className="font-semibold text-stone-800">{vendor.name}</h4>
                                            <div className="flex items-center gap-2 text-sm text-stone-500">
                                                <MapPin size={12} />
                                                <span>{vendor.city}</span>
                                                <span className="text-stone-300">•</span>
                                                <Star size={12} className="text-amber-400" fill="currentColor" />
                                                <span>{vendor.rating}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="flex items-center gap-1 text-emerald-600 text-xs">
                                                <ShieldCheck size={14} />
                                                <span>Verified</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Event Details */}
                        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                                <Calendar className="text-pink-500" size={20} />
                                Event Details
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-stone-600 mb-2">
                                        Event Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={eventDate}
                                        onChange={(e) => setEventDate(e.target.value)}
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Contact Details */}
                        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                                <User className="text-pink-500" size={20} />
                                Your Details
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-stone-600 mb-2">
                                        Full Name *
                                    </label>
                                    <div className="relative">
                                        <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Enter your name"
                                            className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-stone-600 mb-2">
                                        Phone Number *
                                    </label>
                                    <div className="relative">
                                        <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="+91 9876543210"
                                            className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-stone-600 mb-2">
                                        Email (Optional)
                                    </label>
                                    <div className="relative">
                                        <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="your@email.com"
                                            className="w-full pl-12 pr-4 py-3 border border-stone-200 rounded-xl focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar - Pricing Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6 sticky top-6">
                            <h3 className="text-lg font-semibold text-stone-800 mb-4">
                                Price Summary
                            </h3>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-500">Package Total</span>
                                    <span className="font-medium text-stone-800">
                                        {formatPrice(customizations.totalPrice)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-500">Vendors Selected</span>
                                    <span className="font-medium text-stone-800">
                                        {selectedVendors.length}
                                    </span>
                                </div>
                                <div className="border-t border-stone-100 pt-3">
                                    <div className="flex justify-between">
                                        <span className="text-stone-800 font-semibold">Total Amount</span>
                                        <span className="text-xl font-bold text-stone-800">
                                            {formatPrice(customizations.totalPrice)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Token Payment Info */}
                            <div className="bg-pink-50 rounded-xl p-4 mb-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <IndianRupee size={16} className="text-pink-600" />
                                    <span className="font-semibold text-pink-700">
                                        Pay only {formatPrice(tokenAmount)} now
                                    </span>
                                </div>
                                <p className="text-sm text-pink-600">
                                    10% booking token to confirm your date. Remaining amount due before the event.
                                </p>
                            </div>

                            <button
                                onClick={handleSubmit}
                                disabled={!isFormValid || isSubmitting}
                                className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-base transition-all ${isFormValid && !isSubmitting
                                    ? 'bg-pink-600 text-white hover:bg-pink-700 shadow-lg shadow-pink-200'
                                    : 'bg-pink-100 text-pink-300 cursor-not-allowed'
                                    }`}
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <ArrowRight size={18} />
                                        Proceed to Payment - {formatPrice(tokenAmount)}
                                    </>
                                )}
                            </button>

                            {/* Trust Indicators */}
                            <div className="mt-6 space-y-2">
                                {[
                                    { icon: <ShieldCheck size={14} />, text: 'Secure Payment' },
                                    { icon: <Clock size={14} />, text: 'Free Cancellation 48hrs' },
                                    { icon: <Sparkles size={14} />, text: 'Best Price Guarantee' }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-xs text-stone-500">
                                        <span className="text-emerald-500">{item.icon}</span>
                                        {item.text}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingConfirmation;
