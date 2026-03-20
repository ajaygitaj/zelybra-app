
import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { MOCK_VENDORS, TOKEN_CONFIG } from '../constants';
import {
  Star, MapPin, IndianRupee, ChevronLeft,
  Share2, Heart, ShieldCheck, Check,
  MessageCircle, Sparkles,
  Calendar as CalendarIcon, Shield,
  Clock, ArrowRight, ChevronRight, Users,
  ThumbsUp, MessageSquare, Lock, AlertCircle, Info,
  Image, Play, Camera, Grid3X3, ExternalLink
} from 'lucide-react';
import { User as UserType, Booking, BookingStatus } from '../types';
import AvailabilityCalendar from './AvailabilityCalendar';
import { useVendor, VendorReview } from '@/hooks/useVendor';
import { toVendor } from '@/lib/mappers';

interface VendorDetailProps {
  vendorId: string;
  onBack: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  user: UserType | null;
  onRequestAuth: () => void;
  onBookingCreated: (booking: Omit<Booking, 'id' | 'status' | 'bookingDate'>) => void;
  onProceedToPayment: (data: {
    eventDate: string;
    contactInfo: { name: string; phone: string; email: string };
    tokenAmount: number;
    totalAmount: number;
    vendorBooking: {
      vendorId: string;
      vendorName: string;
      vendorImage: string;
      guestCount: string;
    };
  }) => void;
  onVendorSelect?: (vendorId: string) => void;
}

const VendorDetail: React.FC<VendorDetailProps> = ({
  vendorId, onBack, isFavorite = false, onToggleFavorite, user, onRequestAuth, onBookingCreated, onProceedToPayment, onVendorSelect
}) => {
  const router = useRouter();
  const { data: vendorData, isLoading: isVendorLoading } = useVendor(vendorId ?? null);
  const vendor = vendorData?.vendor ? toVendor(vendorData.vendor) : MOCK_VENDORS.find(v => v.id === vendorId);
  const [activeTab, setActiveTab] = useState('About');
  const [formData, setFormData] = useState({ date: '', guests: '100 - 250 Guests', message: '' });
  const [isBookingSuccessful, setIsBookingSuccessful] = useState(false);
  const [showCancellationTerms, setShowCancellationTerms] = useState(false);

  function handleMessageClick() {
    if (!user) { onRequestAuth(); return; }
    const profileId = vendorData?.vendor?.id ?? vendorId;
    router.push(`/messages?vendorId=${profileId}`);
  }

  const basePrice = useMemo(() => {
    return vendorData?.vendor?.min_price ?? 0;
  }, [vendorData]);

  const tokenAmount = useMemo(() => {
    return Math.ceil(basePrice * (TOKEN_CONFIG.tokenPercentage / 100));
  }, [basePrice]);

  // Review state — must be declared before any early returns (Rules of Hooks)
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  if (isVendorLoading) {
    return (
      <div className="min-h-screen bg-stone-50 animate-pulse">
        <div className="h-72 bg-gray-200 w-full" />
        <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
          </div>
          <div className="h-64 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-stone-500">
        <p className="text-lg font-medium">Vendor not found</p>
        <button onClick={onBack} className="text-pink-600 hover:underline text-sm">← Back to listings</button>
      </div>
    );
  }

  const formatPrice = (price: number): string => {
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)}L`;
    if (price >= 1000) return `₹${(price / 1000).toFixed(0)}K`;
    return `₹${price}`;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { onRequestAuth(); return; }

    // Navigate to payment page with vendor booking details
    onProceedToPayment({
      eventDate: formData.date || 'Flexible',
      contactInfo: {
        name: user.name,
        phone: user.phone,
        email: user.email || ''
      },
      tokenAmount: tokenAmount,
      totalAmount: basePrice,
      vendorBooking: {
        vendorId: vendor.id,
        vendorName: vendor.name,
        vendorImage: vendor.image,
        guestCount: formData.guests || 'Unspecified'
      }
    });
  };

  const handleDateSelect = (date: string) => setFormData({ ...formData, date });

  const realReviews = vendorData?.vendor?.reviews ?? [];

  const ratingCounts = [5, 4, 3, 2, 1].map(
    (s) => realReviews.filter((r: { rating: number }) => r.rating === s).length
  );
  const reviewTotal = realReviews.length;

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!vendorData?.vendor?.id || reviewRating === 0) return;
    setReviewSubmitting(true);
    setReviewError(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ vendorId: vendorData.vendor.id, rating: reviewRating, comment: reviewComment }),
      });
      const json = await res.json();
      if (!res.ok) {
        setReviewError(json.error ?? 'Failed to submit review.');
      } else {
        setReviewSuccess(true);
        setShowReviewForm(false);
      }
    } catch {
      setReviewError('Network error. Please try again.');
    } finally {
      setReviewSubmitting(false);
    }
  }

  return (
    <div className="bg-stone-50 min-h-screen pb-24">
      {/* Back Navigation */}
      <div className="max-w-7xl mx-auto px-6 pt-6">
        <button onClick={onBack} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-stone-200 shadow-sm text-stone-600 text-sm font-medium hover:text-pink-600 hover:border-pink-300 transition-all">
          <ChevronLeft size={16} /> Back
        </button>
      </div>

      {/* Hero Section: Image Left + Booking Right */}
      <div className="max-w-7xl mx-auto px-6 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Left: Hero Image + Vendor Info */}
          <div className="lg:col-span-3 space-y-4">
            {/* Main Image */}
            <div className="relative rounded-2xl overflow-hidden h-[420px] group">
              <img
                src={vendor.image}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                alt={vendor.name}
              />
              {/* Overlay badges */}
              <div className="absolute bottom-4 left-4 flex gap-2">
                <span className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-lg backdrop-blur-sm">
                  <ShieldCheck size={14} /> Verified
                </span>
                <span className="bg-pink-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-lg backdrop-blur-sm">
                  <Sparkles size={14} /> Featured
                </span>
              </div>
              {/* Photo count */}
              <button
                onClick={() => setActiveTab('Portfolio')}
                className="absolute bottom-4 right-4 bg-black/60 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-black/80 transition-colors backdrop-blur-sm"
              >
                <Camera size={16} /> {(vendor.gallery ?? []).length > 0 ? `${(vendor.gallery ?? []).length} Photos` : 'Photos'}
              </button>
            </div>

            {/* Vendor Info Card */}
            <div className="bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-display font-bold text-stone-800 mb-2">{vendor.name}</h1>
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <button onClick={() => setActiveTab('Reviews')} className="flex items-center gap-1.5 text-amber-600 font-medium hover:text-amber-700">
                      <Star size={16} className="fill-amber-500 text-amber-500" /> {vendor.rating}
                      <span className="text-stone-400">({vendor.reviewsCount} reviews)</span>
                    </button>
                    <span className="text-stone-300">•</span>
                    <div className="flex items-center gap-1.5 text-stone-600">
                      <MapPin size={14} className="text-stone-400" /> {vendor.city || vendor.category}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={onToggleFavorite} className={`p-3 rounded-xl border transition-all ${isFavorite ? 'bg-pink-50 border-pink-200' : 'border-stone-200 hover:bg-stone-50'}`}>
                    <Heart size={20} className={isFavorite ? 'text-pink-600 fill-pink-600' : 'text-stone-400'} />
                  </button>
                  <button className="p-3 rounded-xl border border-stone-200 hover:bg-stone-50 transition-all text-stone-400">
                    <Share2 size={20} />
                  </button>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3 mt-5 pt-5 border-t border-stone-100">
                <button onClick={() => setActiveTab('Portfolio')} className="flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-200 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-all">
                  <Image size={16} /> {(vendor.gallery ?? []).length > 0 ? `${(vendor.gallery ?? []).length} Photos` : 'Photos'}
                </button>
                <button onClick={() => setActiveTab('Reviews')} className="flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-200 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-all">
                  <MessageCircle size={16} /> {vendor.reviewsCount} Reviews
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-200 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-all">
                  <Share2 size={16} /> Share
                </button>
              </div>
            </div>

            {/* Tabs Section - inside left column for proper alignment */}
            <div className="mt-4">
              <div className="bg-white rounded-xl p-4 border border-stone-200 shadow-sm">
                <div className="flex gap-4 overflow-x-auto">
                  {[
                    { id: 'About', icon: null },
                    { id: 'Portfolio', icon: <Image size={14} /> },
                    { id: 'Videos', icon: <Play size={14} /> },
                    { id: 'Packages', icon: null },
                    { id: 'Availability', icon: <CalendarIcon size={14} /> },
                    { id: 'Reviews', icon: <Star size={14} /> }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`pb-3 text-sm font-medium transition-all relative whitespace-nowrap flex items-center gap-1.5 ${activeTab === tab.id ? 'text-pink-600' : 'text-stone-400 hover:text-stone-600'}`}
                    >
                      {tab.icon}
                      {tab.id}
                      {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-pink-600 rounded-full" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Booking Box + Message - Hidden on Mobile */}
          <div className="hidden lg:block lg:col-span-2 space-y-4" id="booking-sidebar">
            {/* Pricing Card */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-lg overflow-hidden">
              {/* Price Header */}
              <div className="bg-gradient-to-r from-pink-600 to-pink-600 px-6 py-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-white/70 text-sm">Starting from</span>
                    <div className="text-2xl font-bold mt-1">{vendor.price}</div>
                  </div>
                  <div className="bg-white/20 p-2.5 rounded-xl">
                    <IndianRupee size={24} className="text-white" />
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-medium text-stone-500 mb-1.5 block uppercase tracking-wide">Event Date</label>
                  <div className="relative">
                    <CalendarIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all text-stone-800"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-stone-500 mb-1.5 block uppercase tracking-wide">Expected Guests</label>
                  <div className="relative">
                    <Users size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                    <select
                      value={formData.guests}
                      onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none appearance-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all text-stone-800"
                    >
                      <option>50 - 100 Guests</option>
                      <option>100 - 250 Guests</option>
                      <option>250 - 500 Guests</option>
                      <option>500+ Guests</option>
                    </select>
                    <ChevronRight size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 rotate-90" />
                  </div>
                </div>

                {/* Token Info */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Info size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-900">Book with just {TOKEN_CONFIG.tokenPercentage}% token</p>
                      <p className="text-xs text-amber-700 mt-1">Pay {formatPrice(tokenAmount)} now · Vendor will finalize details</p>
                    </div>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="space-y-3">
                  <button
                    type="submit"
                    className={`w-full py-4 rounded-xl font-bold text-base transition-all flex items-center justify-center gap-2 shadow-md ${isBookingSuccessful
                      ? 'bg-emerald-500 text-white'
                      : 'bg-gradient-to-r from-pink-600 to-pink-600 text-white hover:from-pink-700 hover:to-pink-700 hover:shadow-lg hover:-translate-y-0.5'
                      }`}
                    disabled={isBookingSuccessful}
                  >
                    {isBookingSuccessful ? (
                      <><Check size={18} /> Booking Confirmed!</>
                    ) : basePrice > 0 ? (
                      <>Book Now · Pay {formatPrice(tokenAmount)} <ArrowRight size={18} /></>
                    ) : (
                      <>Request a Quote <ArrowRight size={18} /></>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleMessageClick}
                    className="w-full py-3.5 rounded-xl font-semibold text-sm border-2 border-stone-800 text-stone-800 hover:bg-stone-800 hover:text-white transition-all flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={18} /> Send Message
                  </button>
                </div>
              </form>

              {/* Trust Badges */}
              <div className="px-6 pb-5">
                <div className="grid grid-cols-2 gap-2 p-3 bg-stone-50 rounded-xl">
                  {[
                    { icon: <ShieldCheck size={14} className="text-emerald-500" />, label: 'Secure Pay' },
                    { icon: <Lock size={14} className="text-blue-500" />, label: 'Protected' },
                    { icon: <Clock size={14} className="text-purple-500" />, label: 'Fast Refunds' },
                    { icon: <Shield size={14} className="text-pink-500" />, label: 'Verified' }
                  ].map((badge, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-stone-600">
                      {badge.icon}
                      <span className="text-[11px] font-medium">{badge.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Response Time Card */}
            <div className="bg-white rounded-xl p-4 border border-stone-100 flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                <Clock size={18} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-stone-800">Quick Responder</p>
                <p className="text-xs text-stone-500">Usually responds within {vendor.responseTime || '< 2 hours'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content Section - Full Width */}
        <div className="mt-6">
          <div>
            {activeTab === 'About' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-stone-800 mb-3">Description</h3>
                  <p className="text-stone-600 leading-relaxed">{vendor.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-stone-100">
                    <div className="flex items-center gap-2 text-xs text-stone-400 mb-2"><Users size={14} className="text-pink-500" /> Capacity</div>
                    <div className="font-semibold text-stone-800">{vendor.capacity || "300 - 1500 Guests"}</div>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-stone-100">
                    <div className="flex items-center gap-2 text-xs text-stone-400 mb-2"><Clock size={14} className="text-pink-500" /> Response</div>
                    <div className="font-semibold text-stone-800">{vendor.responseTime || "< 2 hours"}</div>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-pink-50 to-purple-50 p-4 rounded-xl border border-pink-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-stone-700">See our work</p>
                      <p className="text-xs text-stone-500">Browse our portfolio of past events</p>
                    </div>
                    <button onClick={() => setActiveTab('Portfolio')} className="flex items-center gap-2 bg-pink-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-pink-700 transition">
                      <Image size={14} /> View Portfolio
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Portfolio' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-stone-800">Our Work</h3>
                    <p className="text-sm text-stone-500">Browse photos from real events</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-stone-400">
                    <Camera size={14} /> {(vendor.gallery ?? []).length} photos
                  </div>
                </div>
                {(vendor.gallery ?? []).length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {(vendor.gallery ?? []).map((img, i) => (
                      <div key={i} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer">
                        <img src={img} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                          <ExternalLink size={24} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-stone-100 p-10 text-center">
                    <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Camera size={24} className="text-stone-400" />
                    </div>
                    <p className="text-stone-600 font-medium">No photos yet</p>
                    <p className="text-stone-400 text-sm mt-1">The vendor hasn't added gallery photos yet. Contact them directly for portfolio samples.</p>
                  </div>
                )}
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-xl border border-purple-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-stone-700">Watch our events come alive</p>
                      <p className="text-xs text-stone-500">See video highlights from past celebrations</p>
                    </div>
                    <button onClick={() => setActiveTab('Videos')} className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition">
                      <Play size={14} /> Watch Videos
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Videos' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-stone-800">Event Videos</h3>
                  <p className="text-sm text-stone-500">Video highlights from past events</p>
                </div>
                <div className="bg-white rounded-xl border border-stone-100 p-12 text-center">
                  <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Play size={24} className="text-stone-400" />
                  </div>
                  <p className="text-stone-600 font-medium">No videos uploaded yet</p>
                  <p className="text-stone-400 text-sm mt-1 max-w-xs mx-auto">The vendor hasn't added any video content yet. Reach out to them directly for video portfolio samples.</p>
                  <button
                    onClick={handleMessageClick}
                    className="mt-4 px-5 py-2.5 bg-pink-600 text-white rounded-xl text-sm font-medium hover:bg-pink-700 transition-all inline-flex items-center gap-2"
                  >
                    <MessageCircle size={16} /> Ask for Portfolio
                  </button>
                </div>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-stone-700">Ready to explore packages?</p>
                      <p className="text-xs text-stone-500">See our pricing and what's included</p>
                    </div>
                    <button onClick={() => setActiveTab('Packages')} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition">
                      <Sparkles size={14} /> View Packages
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Packages' && (
              <div className="space-y-6">
                {(() => {
                  const services = (vendorData?.vendor?.vendor_services ?? []).filter(s => s.is_active);
                  return services.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {services.map((svc) => (
                        <div key={svc.id} className="bg-white rounded-xl border border-stone-100 hover:border-pink-200 transition-all overflow-hidden">
                          {svc.image_url && (
                            <img src={svc.image_url} alt={svc.service_name} className="w-full h-36 object-cover" />
                          )}
                          <div className="p-5">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h4 className="font-semibold text-stone-800">{svc.service_name}</h4>
                                {svc.category && (
                                  <span className="inline-flex items-center gap-1 text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full mt-1">{svc.category}</span>
                                )}
                              </div>
                              <div className="text-right flex-shrink-0">
                                <div className="text-lg font-bold text-pink-600">₹{svc.base_price.toLocaleString('en-IN')}</div>
                                {svc.price_per_guest && svc.price_per_guest > 0 && (
                                  <p className="text-xs text-stone-400">+₹{svc.price_per_guest}/guest</p>
                                )}
                              </div>
                            </div>
                            {svc.inclusions.length > 0 && (
                              <ul className="space-y-1 mb-2">
                                {svc.inclusions.map((inc, j) => (
                                  <li key={j} className="flex items-center gap-2 text-xs text-stone-500">
                                    <Check size={12} className="text-emerald-500 flex-shrink-0" /> {inc}
                                  </li>
                                ))}
                              </ul>
                            )}
                            {svc.exclusions.length > 0 && (
                              <ul className="space-y-1 mb-3">
                                {svc.exclusions.map((exc, j) => (
                                  <li key={j} className="flex items-center gap-2 text-xs text-stone-400">
                                    <AlertCircle size={12} className="text-red-400 flex-shrink-0" /> {exc}
                                  </li>
                                ))}
                              </ul>
                            )}
                            <button
                              onClick={() => document.getElementById('booking-sidebar')?.scrollIntoView({ behavior: 'smooth' })}
                              className="w-full mt-3 bg-stone-950 text-white py-2.5 rounded-xl font-medium text-sm hover:bg-pink-600 transition-all"
                            >
                              Book This Package
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white p-8 rounded-xl border border-stone-100 text-center">
                      <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Sparkles size={28} className="text-pink-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-stone-800 mb-2">Custom Packages Available</h3>
                      <p className="text-stone-500 text-sm mb-4">
                        This vendor offers customized packages based on your specific requirements.
                        Contact them to discuss your event needs and get a personalized quote.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                          onClick={handleMessageClick}
                          className="px-6 py-3 bg-pink-600 text-white rounded-xl font-medium text-sm hover:bg-pink-700 transition-all flex items-center justify-center gap-2"
                        >
                          <MessageCircle size={16} /> Request Quote
                        </button>
                        <button
                          onClick={() => document.getElementById('booking-sidebar')?.scrollIntoView({ behavior: 'smooth' })}
                          className="px-6 py-3 border-2 border-stone-800 text-stone-800 rounded-xl font-medium text-sm hover:bg-stone-800 hover:text-white transition-all"
                        >
                          Book Consultation
                        </button>
                      </div>
                    </div>
                  );
                })()}
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-stone-700">Check your date</p>
                      <p className="text-xs text-stone-500">See if we're available for your event</p>
                    </div>
                    <button onClick={() => setActiveTab('Availability')} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
                      <CalendarIcon size={14} /> Check Availability
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Availability' && (
              <div className="space-y-6">
                <div className="max-w-xl mx-auto">
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-semibold text-stone-800">Check Availability</h3>
                    <p className="text-sm text-stone-500">Select a date to see if we're available</p>
                  </div>
                  <AvailabilityCalendar
                    vendorSlug={vendor.slug}
                    onDateSelect={handleDateSelect}
                    selectedDate={formData.date}
                  />
                </div>
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-xl border border-amber-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-stone-700">See what others say</p>
                      <p className="text-xs text-stone-500">Read reviews from past clients</p>
                    </div>
                    <button onClick={() => setActiveTab('Reviews')} className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-700 transition">
                      <Star size={14} /> Read Reviews
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Reviews' && (
              <div className="space-y-6">
                <div className="flex items-center gap-6 p-4 bg-white rounded-xl border border-stone-100">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-stone-800">{vendor.rating || '—'}</div>
                    <div className="flex justify-center gap-0.5 text-amber-400 my-1">
                      {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < Math.floor(vendor.rating ?? 0) ? "currentColor" : "none"} />)}
                    </div>
                    <div className="text-xs text-stone-400">{reviewTotal} reviews</div>
                  </div>
                  <div className="flex-grow space-y-2">
                    {[5, 4, 3, 2, 1].map((stars, idx) => (
                      <div key={stars} className="flex items-center gap-3">
                        <span className="text-xs text-stone-400 w-3">{stars}</span>
                        <div className="flex-grow h-1.5 bg-stone-100 rounded-full overflow-hidden">
                          <div className="h-full bg-pink-600 rounded-full" style={{ width: reviewTotal > 0 ? `${(ratingCounts[idx] / reviewTotal) * 100}%` : '0%' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Write a Review */}
                {user && !reviewSuccess && (
                  <div className="bg-white rounded-xl border border-stone-100 p-4">
                    {!showReviewForm ? (
                      <button
                        onClick={() => setShowReviewForm(true)}
                        className="flex items-center gap-2 text-sm font-medium text-pink-600 hover:text-pink-700"
                      >
                        <Star size={14} /> Write a Review
                      </button>
                    ) : (
                      <form onSubmit={submitReview} className="space-y-3">
                        <p className="text-sm font-medium text-stone-700">Your Rating</p>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setReviewRating(s)}
                              className="p-0.5"
                            >
                              <Star size={24} className={s <= reviewRating ? 'text-amber-400 fill-amber-400' : 'text-stone-200'} />
                            </button>
                          ))}
                        </div>
                        <textarea
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share your experience with this vendor..."
                          rows={3}
                          className="w-full border border-stone-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 resize-none"
                          required
                        />
                        {reviewError && <p className="text-xs text-red-500">{reviewError}</p>}
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={reviewSubmitting || reviewRating === 0}
                            className="px-4 py-2 bg-pink-600 text-white rounded-lg text-sm font-medium hover:bg-pink-700 disabled:opacity-50 transition-colors"
                          >
                            {reviewSubmitting ? 'Submitting…' : 'Submit Review'}
                          </button>
                          <button type="button" onClick={() => setShowReviewForm(false)} className="px-4 py-2 text-sm text-stone-500 hover:text-stone-700">
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
                {reviewSuccess && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-700 flex items-center gap-2">
                    <Check size={16} /> Review submitted successfully!
                  </div>
                )}

                {realReviews.length === 0 ? (
                  <div className="bg-white rounded-xl border border-stone-100 p-10 text-center">
                    <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Star size={20} className="text-stone-400" />
                    </div>
                    <p className="text-stone-600 font-medium">No reviews yet</p>
                    <p className="text-stone-400 text-sm mt-1">Be the first to share your experience with this vendor.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {realReviews.map((review: VendorReview) => {
                      const name = review.users?.full_name ?? 'Anonymous';
                      const initial = name.charAt(0).toUpperCase();
                      const dateStr = review.created_at ? new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
                      return (
                        <div key={review.id} className="pb-6 border-b border-stone-100 last:border-0">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                              {review.users?.avatar_url ? (
                                <img src={review.users.avatar_url} className="w-10 h-10 rounded-lg object-cover" alt={name} />
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-pink-100 flex items-center justify-center text-pink-600 font-bold text-sm">{initial}</div>
                              )}
                              <div>
                                <div className="font-medium text-stone-800">{name}</div>
                                <div className="text-xs text-stone-400">{dateStr}</div>
                              </div>
                            </div>
                            <div className="flex gap-0.5 text-amber-400">
                              {[...Array(5)].map((_, i) => <Star key={i} size={12} fill={i < review.rating ? "currentColor" : "none"} />)}
                            </div>
                          </div>
                          <p className="text-stone-600 text-sm">{review.comment}</p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="bg-gradient-to-r from-pink-600 to-purple-600 p-6 rounded-2xl text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-semibold">Ready to book {vendor.name}?</p>
                      <p className="text-white/80 text-sm">Join {vendor.completedBookings}+ happy customers</p>
                    </div>
                    <button
                      onClick={() => document.getElementById('booking-sidebar')?.scrollIntoView({ behavior: 'smooth' })}
                      className="flex items-center gap-2 bg-white text-pink-600 px-6 py-3 rounded-xl text-sm font-bold hover:bg-pink-50 transition"
                    >
                      Book Now <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Booking Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 px-4 py-3 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-shrink-0">
            <p className="text-xs text-stone-500">Starting from</p>
            <p className="text-lg font-bold text-stone-900">{vendor.price}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleMessageClick}
              className="px-4 py-3.5 rounded-xl border border-stone-200 flex items-center justify-center gap-2 text-stone-600 font-semibold hover:bg-stone-50 transition-all"
            >
              <MessageCircle size={18} />
            </button>
            <button
              onClick={handleFormSubmit}
              className="bg-gradient-to-r from-pink-600 to-fuchsia-600 text-white font-bold py-3.5 px-5 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-pink-600/30"
            >
              Book Now <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default VendorDetail;
