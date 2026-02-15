
import React, { useState, useMemo } from 'react';
import {
    CreditCard, Wallet, Building2, Smartphone, Check, Shield,
    Lock, ChevronLeft, ArrowRight, Clock, Gift, IndianRupee,
    Package as PackageIcon, BadgeCheck, Sparkles
} from 'lucide-react';
import { Package, Vendor, CelebrationType, CELEBRATION_LABELS } from '../types';
import { MOCK_PACKAGES, MOCK_VENDORS } from '../constants';

interface PaymentPageProps {
    // Package booking props (optional for vendor bookings)
    packageId?: string;
    customizations?: {
        addedServices: any[];
        removedServiceIds: string[];
        totalPrice: number;
    };
    vendorSelections?: Record<string, string>;
    celebrationType?: CelebrationType;
    // Common props
    eventDate: string;
    contactInfo: {
        name: string;
        phone: string;
        email: string;
    };
    tokenAmount: number;
    totalAmount: number;
    onPaymentComplete: () => void;
    onBack: () => void;
    // Vendor booking props (for individual vendor bookings)
    vendorBooking?: {
        vendorId: string;
        vendorName: string;
        vendorImage: string;
        guestCount: string;
    };
}

type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet';

const PaymentPage: React.FC<PaymentPageProps> = ({
    packageId,
    customizations,
    vendorSelections = {},
    celebrationType,
    eventDate,
    contactInfo,
    tokenAmount,
    totalAmount,
    onPaymentComplete,
    onBack,
    vendorBooking
}) => {
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('upi');
    const [upiId, setUpiId] = useState('');
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCvv, setCardCvv] = useState('');
    const [cardName, setCardName] = useState('');
    const [selectedBank, setSelectedBank] = useState('');
    const [selectedWallet, setSelectedWallet] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    // Get package details
    const selectedPackage = useMemo(() => {
        return MOCK_PACKAGES.find(p => p.id === packageId);
    }, [packageId]);

    // Get selected vendors
    const selectedVendors = useMemo(() => {
        return Object.entries(vendorSelections).map(([category, vendorId]) => {
            const vendor = MOCK_VENDORS.find(v => v.id === vendorId);
            return { category, vendor };
        }).filter(v => v.vendor);
    }, [vendorSelections]);

    // Format price
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN').format(price);
    };

    // Payment methods
    const paymentMethods = [
        { id: 'upi' as PaymentMethod, name: 'UPI', icon: Smartphone, subtitle: 'GPay, PhonePe, Paytm' },
        { id: 'card' as PaymentMethod, name: 'Credit/Debit Card', icon: CreditCard, subtitle: 'Visa, Mastercard, RuPay' },
        { id: 'netbanking' as PaymentMethod, name: 'Net Banking', icon: Building2, subtitle: 'All major banks' },
        { id: 'wallet' as PaymentMethod, name: 'Wallets', icon: Wallet, subtitle: 'Paytm, Amazon Pay' },
    ];

    // Banks for netbanking
    const banks = [
        { id: 'sbi', name: 'State Bank of India' },
        { id: 'hdfc', name: 'HDFC Bank' },
        { id: 'icici', name: 'ICICI Bank' },
        { id: 'axis', name: 'Axis Bank' },
        { id: 'kotak', name: 'Kotak Mahindra Bank' },
    ];

    // Wallets
    const wallets = [
        { id: 'paytm', name: 'Paytm Wallet' },
        { id: 'amazon', name: 'Amazon Pay' },
        { id: 'mobikwik', name: 'MobiKwik' },
    ];

    // Handle payment
    const handlePayment = async () => {
        setIsProcessing(true);

        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));

        setPaymentSuccess(true);

        // After showing success, complete payment flow
        setTimeout(() => {
            onPaymentComplete();
        }, 2000);
    };

    // Check if payment form is valid
    const isFormValid = () => {
        switch (selectedMethod) {
            case 'upi':
                return upiId.includes('@');
            case 'card':
                return cardNumber.length >= 16 && cardExpiry.length >= 4 && cardCvv.length >= 3 && cardName.length > 0;
            case 'netbanking':
                return selectedBank !== '';
            case 'wallet':
                return selectedWallet !== '';
            default:
                return false;
        }
    };

    // Payment success screen
    if (paymentSuccess) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
                    <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                        <Check size={40} className="text-white" />
                    </div>
                    <h1 className="text-2xl font-display font-bold text-stone-800 mb-2">
                        Payment Successful!
                    </h1>
                    <p className="text-stone-500 mb-6">
                        Your token payment of ₹{formatPrice(tokenAmount)} has been received.
                    </p>
                    <div className="bg-emerald-50 rounded-xl p-4 mb-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-stone-600">Transaction ID</span>
                            <span className="font-mono text-stone-800">TXN{Date.now()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-stone-600">Event Date</span>
                            <span className="text-stone-800">{eventDate}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 justify-center text-sm text-stone-500">
                        <Clock size={14} />
                        <span>Redirecting to booking details...</span>
                    </div>
                </div>
            </div>
        );
    }

    // Processing screen
    if (isProcessing) {
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                    <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                    <h2 className="text-xl font-semibold text-stone-800 mb-2">Processing Payment</h2>
                    <p className="text-stone-500">Please wait while we confirm your payment...</p>
                    <p className="text-pink-600 font-semibold mt-4">₹{formatPrice(tokenAmount)}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <button
                        onClick={onBack}
                        className="p-2 rounded-lg hover:bg-white text-stone-500 hover:text-stone-800 transition-all"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-display font-bold text-stone-800">
                            Complete Payment
                        </h1>
                        <p className="text-stone-500 text-sm">
                            Pay token amount to confirm your booking
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Payment Form */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Amount Card */}
                        <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-pink-100 text-sm mb-1">Token Amount (10%)</p>
                                    <div className="flex items-center gap-1">
                                        <IndianRupee size={28} />
                                        <span className="text-3xl font-bold">{formatPrice(tokenAmount)}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-pink-100 text-xs mb-1">Total Package</p>
                                    <p className="text-lg font-semibold">₹{formatPrice(totalAmount)}</p>
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-2 text-pink-100 text-sm">
                                <Gift size={14} />
                                <span>Remaining ₹{formatPrice(totalAmount - tokenAmount)} due before event</span>
                            </div>
                        </div>

                        {/* Payment Methods */}
                        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
                            <h2 className="text-lg font-semibold text-stone-800 mb-4">Select Payment Method</h2>

                            <div className="grid grid-cols-2 gap-3 mb-6">
                                {paymentMethods.map((method) => {
                                    const Icon = method.icon;
                                    const isSelected = selectedMethod === method.id;
                                    return (
                                        <button
                                            key={method.id}
                                            onClick={() => setSelectedMethod(method.id)}
                                            className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left ${isSelected
                                                ? 'border-pink-500 bg-pink-50'
                                                : 'border-stone-200 hover:border-pink-200'
                                                }`}
                                        >
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSelected ? 'bg-pink-500 text-white' : 'bg-stone-100 text-stone-600'
                                                }`}>
                                                <Icon size={20} />
                                            </div>
                                            <div>
                                                <div className="font-semibold text-stone-800">{method.name}</div>
                                                <div className="text-xs text-stone-500">{method.subtitle}</div>
                                            </div>
                                            {isSelected && (
                                                <Check size={16} className="text-pink-500 ml-auto" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Payment Form Fields */}
                            <div className="space-y-4">
                                {selectedMethod === 'upi' && (
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">
                                            Enter UPI ID
                                        </label>
                                        <input
                                            type="text"
                                            value={upiId}
                                            onChange={(e) => setUpiId(e.target.value)}
                                            placeholder="yourname@upi"
                                            className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                        />
                                        <p className="text-xs text-stone-500 mt-2">
                                            Example: 9876543210@paytm, yourname@okhdfcbank
                                        </p>
                                    </div>
                                )}

                                {selectedMethod === 'card' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-stone-700 mb-2">
                                                Card Number
                                            </label>
                                            <input
                                                type="text"
                                                value={cardNumber}
                                                onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                                                placeholder="1234 5678 9012 3456"
                                                className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent font-mono"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-stone-700 mb-2">
                                                    Expiry (MM/YY)
                                                </label>
                                                <input
                                                    type="text"
                                                    value={cardExpiry}
                                                    onChange={(e) => setCardExpiry(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                                    placeholder="MM/YY"
                                                    className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent font-mono"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-stone-700 mb-2">
                                                    CVV
                                                </label>
                                                <input
                                                    type="password"
                                                    value={cardCvv}
                                                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                                    placeholder="•••"
                                                    className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent font-mono"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-stone-700 mb-2">
                                                Name on Card
                                            </label>
                                            <input
                                                type="text"
                                                value={cardName}
                                                onChange={(e) => setCardName(e.target.value)}
                                                placeholder="John Doe"
                                                className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                            />
                                        </div>
                                    </>
                                )}

                                {selectedMethod === 'netbanking' && (
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">
                                            Select Your Bank
                                        </label>
                                        <div className="grid grid-cols-1 gap-2">
                                            {banks.map((bank) => (
                                                <button
                                                    key={bank.id}
                                                    onClick={() => setSelectedBank(bank.id)}
                                                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${selectedBank === bank.id
                                                        ? 'border-pink-500 bg-pink-50'
                                                        : 'border-stone-200 hover:border-pink-200'
                                                        }`}
                                                >
                                                    <Building2 size={18} className="text-stone-600" />
                                                    <span className="text-stone-800">{bank.name}</span>
                                                    {selectedBank === bank.id && (
                                                        <Check size={16} className="text-pink-500 ml-auto" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {selectedMethod === 'wallet' && (
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">
                                            Select Wallet
                                        </label>
                                        <div className="grid grid-cols-1 gap-2">
                                            {wallets.map((wallet) => (
                                                <button
                                                    key={wallet.id}
                                                    onClick={() => setSelectedWallet(wallet.id)}
                                                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${selectedWallet === wallet.id
                                                        ? 'border-pink-500 bg-pink-50'
                                                        : 'border-stone-200 hover:border-pink-200'
                                                        }`}
                                                >
                                                    <Wallet size={18} className="text-stone-600" />
                                                    <span className="text-stone-800">{wallet.name}</span>
                                                    {selectedWallet === wallet.id && (
                                                        <Check size={16} className="text-pink-500 ml-auto" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Security Notice */}
                        <div className="bg-emerald-50 rounded-xl p-4 flex items-center gap-4">
                            <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center">
                                <Lock size={18} className="text-white" />
                            </div>
                            <div className="flex-grow">
                                <div className="font-semibold text-emerald-800">Secure Payment</div>
                                <div className="text-sm text-emerald-600">
                                    256-bit SSL encrypted. Your payment information is safe with us.
                                </div>
                            </div>
                            <Shield className="text-emerald-600" size={24} />
                        </div>
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6 sticky top-4">
                            <h3 className="text-lg font-semibold text-stone-800 mb-4">Order Summary</h3>

                            {/* Vendor Booking (Individual vendor) */}
                            {vendorBooking && (
                                <div className="flex items-center gap-3 pb-4 border-b border-stone-100 mb-4">
                                    <img
                                        src={vendorBooking.vendorImage}
                                        alt={vendorBooking.vendorName}
                                        className="w-14 h-14 rounded-xl object-cover"
                                    />
                                    <div>
                                        <div className="font-medium text-stone-800">{vendorBooking.vendorName}</div>
                                        <div className="text-sm text-stone-500">
                                            {vendorBooking.guestCount}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Package Booking */}
                            {!vendorBooking && selectedPackage && (
                                <>
                                    <div className="flex items-center gap-3 pb-4 border-b border-stone-100 mb-4">
                                        <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center">
                                            <PackageIcon className="text-pink-600" size={20} />
                                        </div>
                                        <div>
                                            <div className="font-medium text-stone-800">{selectedPackage.name}</div>
                                            <div className="text-sm text-stone-500">
                                                {celebrationType && CELEBRATION_LABELS[celebrationType]}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Vendors */}
                                    <div className="space-y-2 mb-4 pb-4 border-b border-stone-100">
                                        <div className="text-sm font-medium text-stone-600 flex items-center gap-2">
                                            <BadgeCheck size={14} className="text-emerald-500" />
                                            {selectedVendors.length} Vendors Selected
                                        </div>
                                        {selectedVendors.slice(0, 3).map(({ category, vendor }) => (
                                            <div key={category} className="text-xs text-stone-500 flex items-center gap-2">
                                                <Sparkles size={10} className="text-pink-400" />
                                                {vendor?.name}
                                            </div>
                                        ))}
                                        {selectedVendors.length > 3 && (
                                            <div className="text-xs text-stone-400">
                                                +{selectedVendors.length - 3} more vendors
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* Event Details */}
                            <div className="space-y-2 mb-4 pb-4 border-b border-stone-100">
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-500">Event Date</span>
                                    <span className="text-stone-800 font-medium">{eventDate}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-500">Contact</span>
                                    <span className="text-stone-800">{contactInfo.name}</span>
                                </div>
                            </div>

                            {/* Price Breakdown */}
                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-500">Package Total</span>
                                    <span className="text-stone-700">₹{formatPrice(totalAmount)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-pink-600">
                                    <span>Token (10%)</span>
                                    <span className="font-semibold">₹{formatPrice(tokenAmount)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-stone-400">
                                    <span>Balance Due</span>
                                    <span>₹{formatPrice(totalAmount - tokenAmount)}</span>
                                </div>
                            </div>

                            {/* Pay Button */}
                            <button
                                onClick={handlePayment}
                                disabled={!isFormValid()}
                                className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-base transition-all ${isFormValid()
                                    ? 'bg-pink-600 text-white hover:bg-pink-700 shadow-lg shadow-pink-200'
                                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                                    }`}
                            >
                                <Lock size={18} />
                                <span>Pay ₹{formatPrice(tokenAmount)}</span>
                            </button>

                            <p className="text-xs text-center text-stone-400 mt-3">
                                By paying, you agree to our Terms & Conditions
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentPage;
