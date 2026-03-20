
import React, { useState, useMemo } from 'react';
import { MOCK_VENDORS, TOP_CITIES, SERVICE_CATEGORIES } from '../constants';
import { Star, MapPin, X, Heart, ShieldCheck, ArrowRight, Check, Clock, CheckCircle2, Sparkles, Scale, Square, CheckSquare, SlidersHorizontal, ChevronLeft } from 'lucide-react';
import { SearchFilters, VendorVerificationStatus, CELEBRATION_LABELS } from '../types';
import { usePlanningContext } from '../contexts/PlanningContext';
import ExpertChatModal from './ExpertChatModal';
import { useVendors } from '@/hooks/useVendors';
import { toVendor } from '@/lib/mappers';

interface VendorListingsProps {
  initialFilters?: SearchFilters;
  onVendorSelect?: (id: string, filters?: { city: string; category: string }) => void;
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
  compareIds?: string[];
  onToggleCompare?: (id: string) => void;
  onOpenCompare?: () => void;
  onBack?: () => void;
  defaultCity?: string;
}

const VendorListings: React.FC<VendorListingsProps> = ({
  initialFilters,
  onVendorSelect,
  favorites = [],
  onToggleFavorite,
  compareIds = [],
  onToggleCompare,
  onOpenCompare,
  onBack,
  defaultCity = '',
}) => {
  // Get planning context for intelligent defaults
  const { planningIntent, getFormattedSummary } = usePlanningContext();

  // Use planning context as fallback when no initial filters provided; global city as last fallback
  const effectiveCity = initialFilters?.city || (planningIntent.isActive ? planningIntent.city : '') || defaultCity || '';
  const effectiveCategory = initialFilters?.category || '';

  const [filterCity, setFilterCity] = useState(effectiveCity);
  const [filterCategory, setFilterCategory] = useState(effectiveCategory);
  const [showVerifiedOnly, setShowVerifiedOnly] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(initialFilters?.featured || false);
  const [showExpertModal, setShowExpertModal] = useState(false);

  const { data: vendorsData } = useVendors({
    city: filterCity || undefined,
    category: filterCategory || undefined,
    trust_tier: showVerifiedOnly ? 'verified' : undefined,
    is_featured: showFeaturedOnly ? true : undefined,
    limit: 50,
  });

  const filteredVendors = useMemo(() => {
    if (vendorsData?.vendors?.length) {
      return vendorsData.vendors.map(toVendor);
    }
    // Fallback to mock data while DB is not connected
    return MOCK_VENDORS.filter(v => {
      if (showVerifiedOnly && v.verificationStatus !== VendorVerificationStatus.Approved) return false;
      if (showFeaturedOnly && !v.isFeatured) return false;
      if (filterCity && v.city !== filterCity) return false;
      if (filterCategory && v.category !== filterCategory) return false;
      return true;
    });
  }, [vendorsData, filterCity, filterCategory, showVerifiedOnly, showFeaturedOnly]);

  return (
    <div className="min-h-screen bg-stone-25 pb-24 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

          {/* Mobile backdrop overlay */}
          {showMobileFilters && (
            <div
              className="fixed inset-0 bg-black/40 z-40 lg:hidden"
              onClick={() => setShowMobileFilters(false)}
            />
          )}

          {/* Sidebar Filters — desktop sidebar / mobile bottom sheet */}
          <aside className={`fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-2xl shadow-2xl p-6 max-h-[85vh] overflow-y-auto lg:relative lg:inset-auto lg:z-auto lg:bg-transparent lg:p-0 lg:block lg:w-72 lg:max-h-none lg:shadow-none lg:rounded-none flex-shrink-0 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            {/* Drag handle — mobile only */}
            <div className="flex justify-center mb-4 lg:hidden">
              <div className="w-10 h-1 bg-stone-200 rounded-full" />
            </div>
            <div className="flex justify-between items-center lg:hidden mb-6">
              <h2 className="text-xl font-display font-bold text-stone-800">Filters</h2>
              <button onClick={() => setShowMobileFilters(false)} className="p-2 bg-stone-100 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 lg:sticky lg:top-24">
              {/* Filter Card */}
              <div className="bg-white p-6 rounded-2xl border border-stone-100">
                <h2 className="text-xs font-semibold tracking-wide uppercase text-stone-400 mb-6">Refine Results</h2>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-2">Location</label>
                    <select
                      value={filterCity}
                      onChange={e => setFilterCity(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                    >
                      <option value="">All Cities</option>
                      {TOP_CITIES.map(c => <option key={c.value} value={c.value}>{c.value}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-2">Service Type</label>
                    <select
                      value={filterCategory}
                      onChange={e => setFilterCategory(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                    >
                      <option value="">All Categories</option>
                      {SERVICE_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.value}</option>)}
                    </select>
                  </div>

                  {/* Verified Toggle */}
                  <div className="pt-4 border-t border-stone-100">
                    <button
                      onClick={() => setShowVerifiedOnly(!showVerifiedOnly)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl transition-all ${showVerifiedOnly
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-stone-50 text-stone-500'
                        }`}
                    >
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <ShieldCheck size={16} /> Verified Only
                      </span>
                      <div className={`w-10 h-6 rounded-full transition-all relative ${showVerifiedOnly ? 'bg-emerald-500' : 'bg-stone-300'}`}>
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${showVerifiedOnly ? 'left-5' : 'left-1'}`} />
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile: Show Results button */}
              <div className="lg:hidden">
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="w-full py-3.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-semibold text-sm transition-colors"
                >
                  Show {filteredVendors.length} Results
                </button>
              </div>

              {/* Concierge CTA */}
              <div className="bg-gradient-to-br from-pink-50 via-white to-fuchsia-50 p-6 rounded-2xl border border-pink-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-pink-200/40 rounded-full blur-3xl -mr-12 -mt-12" />
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-fuchsia-200/30 rounded-full blur-2xl -ml-10 -mb-10" />
                <h3 className="font-display font-bold text-lg mb-2 relative z-10 text-stone-900">Need Help?</h3>
                <p className="text-stone-500 text-sm mb-5 relative z-10">Our concierge team can help you find the perfect vendors.</p>
                <button
                  onClick={() => setShowExpertModal(true)}
                  className="w-full bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-700 hover:to-fuchsia-700 text-white py-3 rounded-xl font-semibold text-sm transition-all relative z-10 shadow-lg shadow-pink-600/25"
                >
                  Talk to Expert
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-grow">
            {/* Mobile: back button + filter trigger bar */}
            <div className="flex lg:hidden items-center gap-2 mb-5 overflow-x-auto pb-1">
              {onBack && (
                <button
                  onClick={onBack}
                  className="p-2.5 bg-white border border-stone-200 rounded-xl flex-shrink-0 hover:bg-stone-50 transition-colors"
                >
                  <ChevronLeft size={18} className="text-stone-600" />
                </button>
              )}
              <button
                onClick={() => setShowMobileFilters(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-200 rounded-xl text-sm font-semibold text-stone-700 shadow-sm flex-shrink-0 hover:border-pink-300 transition-colors"
              >
                <SlidersHorizontal size={15} />
                Filters
                {(filterCity || filterCategory) && (
                  <span className="w-2 h-2 rounded-full bg-pink-500 flex-shrink-0" />
                )}
              </button>
              {filterCity && (
                <span className="flex items-center gap-1.5 px-3 py-2 bg-pink-50 text-pink-700 rounded-xl text-xs font-medium flex-shrink-0">
                  📍 {filterCity}
                  <button onClick={() => setFilterCity('')} className="hover:text-pink-900 ml-0.5"><X size={11} /></button>
                </span>
              )}
              {filterCategory && (
                <span className="flex items-center gap-1.5 px-3 py-2 bg-pink-50 text-pink-700 rounded-xl text-xs font-medium flex-shrink-0">
                  {filterCategory}
                  <button onClick={() => setFilterCategory('')} className="hover:text-pink-900 ml-0.5"><X size={11} /></button>
                </span>
              )}
            </div>

            {/* Desktop back button */}
            {onBack && (
              <button
                onClick={onBack}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-stone-200 shadow-sm text-stone-600 text-sm font-medium hover:text-pink-600 hover:border-pink-300 transition-all mb-5"
              >
                <ChevronLeft size={16} /> Back
              </button>
            )}

            {/* Header */}
            <div className="mb-10">
              {/* Context-aware title */}
              {planningIntent.isActive && planningIntent.celebrationType ? (
                <>
                  <div className="flex items-center gap-2 text-pink-600 text-sm font-medium mb-2">
                    <Sparkles size={14} />
                    <span>For your {CELEBRATION_LABELS[planningIntent.celebrationType]}</span>
                  </div>
                  <h1 className="font-display text-3xl md:text-4xl font-bold text-stone-950 mb-3">
                    {filterCategory || 'All Vendors'}
                  </h1>
                </>
              ) : (
                <h1 className="font-display text-3xl md:text-4xl font-bold text-stone-950 mb-3">
                  {showFeaturedOnly ? '⭐ Premium Vendors' : (filterCategory || 'All Vendors')}
                </h1>
              )}
              <div className="flex items-center gap-3 text-stone-500 text-sm">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-pink-500" />
                  {filterCity || 'All Cities'}
                </span>
                <span className="w-1 h-1 rounded-full bg-stone-300" />
                <span className="font-medium text-stone-700">{filteredVendors.length} vendors</span>
                {planningIntent.isActive && planningIntent.guestRange && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-stone-300" />
                    <span className="text-stone-500">{planningIntent.guestRange} guests</span>
                  </>
                )}
              </div>
            </div>

            {/* Vendor Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredVendors.map((vendor, idx) => {
                const isComparing = compareIds?.includes(vendor.id);
                const isFavorite = favorites.includes(vendor.id);
                const lastBookedTimes = ['2 hours ago', '45 mins ago', '1 hour ago', '3 hours ago'];
                const lastBooked = lastBookedTimes[idx % lastBookedTimes.length];

                return (
                  <div
                    key={vendor.id}
                    className="bg-white rounded-2xl overflow-hidden border border-stone-200 hover:border-pink-300 hover:shadow-lg transition-all duration-300 group cursor-pointer"
                    onClick={() => onVendorSelect?.(vendor.slug || vendor.id, { city: filterCity, category: filterCategory })}
                  >
                    {/* Image */}
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={vendor.image}
                        alt={vendor.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Badges Overlay */}
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {vendor.verificationStatus === VendorVerificationStatus.Approved && (
                          <span className="px-2 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded flex items-center gap-1">
                            <ShieldCheck size={10} /> VERIFIED
                          </span>
                        )}
                        {vendor.trustTier === 'Curated' && (
                          <span className="px-2 py-1 bg-amber-500 text-white text-[10px] font-bold rounded">
                            ⭐ FEATURED
                          </span>
                        )}
                        {vendor.responseSLA && vendor.responseSLA <= 2 && (
                          <span className="px-2 py-1 bg-blue-600 text-white text-[10px] font-bold rounded">
                            ⚡ INSTANT CONFIRM
                          </span>
                        )}
                      </div>

                      {/* Favorite Button - Top Right */}
                      <button
                        onClick={(e) => { e.stopPropagation(); onToggleFavorite?.(vendor.id); }}
                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:scale-110 transition-all shadow-md"
                      >
                        <Heart
                          size={18}
                          className={isFavorite ? 'text-pink-600 fill-pink-600' : 'text-stone-400'}
                        />
                      </button>

                      {/* Compare Button - Bottom Left (above ratings) */}
                      <button
                        onClick={(e) => { e.stopPropagation(); onToggleCompare?.(vendor.id); }}
                        className={`absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all shadow-md ${isComparing
                          ? 'bg-pink-600 text-white'
                          : 'bg-white/95 backdrop-blur-sm text-stone-600 hover:bg-pink-50 hover:text-pink-600'
                          }`}
                        title="Add to compare"
                      >
                        {isComparing ? <CheckSquare size={14} /> : <Square size={14} />}
                        <span className="text-xs font-semibold">Compare</span>
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      {/* Header Row */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-grow min-w-0 pr-2">
                          <h3 className="font-bold text-lg text-stone-800 group-hover:text-pink-600 transition-colors truncate">
                            {vendor.name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-sm text-stone-500 mt-0.5">
                            <MapPin size={12} className="text-pink-500 flex-shrink-0" />
                            <span className="truncate">{vendor.city}</span>
                            <span className="text-stone-300">·</span>
                            <span className="truncate">{vendor.category}</span>
                          </div>
                        </div>

                        {/* Rating with Count */}
                        <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded-lg flex-shrink-0">
                          <Star size={14} className="fill-current" />
                          <span className="text-sm font-bold">{vendor.rating}</span>
                          <span className="text-xs text-green-600">({vendor.reviewsCount})</span>
                        </div>
                      </div>

                      {/* Stats Row */}
                      <div className="flex items-center gap-3 text-xs text-stone-500 mb-3">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 size={12} className="text-emerald-500" />
                          {vendor.completedBookings} bookings
                        </span>
                        {vendor.responseTime && (
                          <span className="flex items-center gap-1">
                            <Clock size={12} className="text-blue-500" />
                            Responds {vendor.responseTime}
                          </span>
                        )}
                      </div>

                      {/* Price & CTA Row */}
                      <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                        <div>
                          <p className="text-xs text-stone-400">Starting from</p>
                          <p className="text-xl font-bold text-stone-800">{vendor.price.split(' - ')[0]}</p>
                        </div>

                        <button
                          onClick={(e) => { e.stopPropagation(); onVendorSelect?.(vendor.slug || vendor.id, { city: filterCity, category: filterCategory }); }}
                          className="flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                        >
                          Check Availability
                          <ArrowRight size={14} />
                        </button>
                      </div>

                      {/* Social Proof */}
                      <div className="mt-3 pt-2 border-t border-stone-100">
                        <p className="text-xs text-orange-600 font-medium flex items-center gap-1">
                          <span className="inline-block w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse"></span>
                          Last booked {lastBooked}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Empty state */}
              {filteredVendors.length === 0 && (
                <div className="col-span-2 py-16 flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center mb-4">
                    <MapPin size={28} className="text-stone-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-stone-800 mb-2">
                    No vendors in {filterCity || 'this area'} yet
                  </h3>
                  <p className="text-stone-500 text-sm mb-5 max-w-xs">
                    We're growing fast! Try a different city or browse all vendors.
                  </p>
                  <button
                    onClick={() => setFilterCity('')}
                    className="px-4 py-2 text-sm font-medium text-pink-600 border border-pink-200 rounded-xl hover:bg-pink-50 transition-colors"
                  >
                    Show all cities
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Compare Bar - Positioned above BottomNav on mobile */}
        {compareIds.length > 0 && (
          <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-lg px-4">
            <div className="bg-white backdrop-blur-xl border border-pink-200 p-4 rounded-2xl shadow-2xl flex items-center justify-between">
              <div className="flex items-center gap-4 ml-2">
                <div className="w-10 h-10 rounded-xl bg-pink-600 flex items-center justify-center text-white font-bold">
                  {compareIds.length}
                </div>
                <div>
                  <div className="text-stone-800 font-semibold text-sm">Compare Vendors</div>
                  <div className="text-stone-400 text-xs">Select at least 2</div>
                </div>
              </div>
              <button
                disabled={compareIds.length < 2}
                onClick={onOpenCompare}
                className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all ${compareIds.length >= 2
                  ? 'bg-pink-600 text-white hover:bg-pink-700'
                  : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                  }`}
              >
                Compare Now
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Expert Chat Modal */}
      <ExpertChatModal isOpen={showExpertModal} onClose={() => setShowExpertModal(false)} />
    </div>
  );
};

export default VendorListings;
