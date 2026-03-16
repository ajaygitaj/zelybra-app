'use client';

import React, { useState, useEffect } from 'react';
import { Page, SearchFilters, User, Booking, OnboardingData, UserRole, BookingStatus, CelebrationType, GuestRange } from './types';
import { PlanningProvider } from './contexts/PlanningContext';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Hero from './components/Hero';
import CategoryGrid from './components/CategoryGrid';
import VendorListings from './components/VendorListings';
import VendorDetail from './components/VendorDetail';
import FavoritesView from './components/FavoritesView';
import ComparisonView from './components/ComparisonView';
import RealWeddings from './components/RealWeddings';
import ServicesSection from './components/ServicesSection';
import PlanningDashboard from './components/PlanningDashboard';
import OnboardingFlow from './components/OnboardingFlow';
import ProfileView from './components/ProfileView';
import MyBookings from './components/MyBookings';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';
import ValuePreview from './components/ValuePreview';
import TrustLayer from './components/TrustLayer';
import FeaturedExperiences from './components/FeaturedExperiences';
import TrustSafetyStrip from './components/TrustSafetyStrip';
import IntentReinforcementStrip from './components/IntentReinforcementStrip';
import PackageSelector from './components/PackageSelector';
import VendorCurationStepByStep from './components/VendorCurationStepByStep';
import VendorCurationCombined from './components/VendorCurationCombined';
import BookingConfirmation from './components/BookingConfirmation';
import PaymentPage from './components/PaymentPage';
import InspirationPage from './components/InspirationPage';
import ServicesPage from './components/ServicesPage';
import PlanningBanner from './components/PlanningBanner';
import ZelybraChoice from './components/ZelybraChoice';
import ResumePlanningBanner from './components/ResumePlanningBanner';
import RecentlyViewedSection from './components/RecentlyViewedSection';
import ScrollAnchor from './components/ScrollAnchor';
import {
  getPlanningProgress,
  clearPlanningProgress,
  addRecentlyViewedVendor,
  PlanningSession
} from './services/sessionPersistence';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Clock } from 'lucide-react';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [searchFilters, setSearchFilters] = useState<SearchFilters | null>(null);
  const [intentData, setIntentData] = useState<Partial<OnboardingData> | null>(null);
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [selectedCelebrationType, setSelectedCelebrationType] = useState<CelebrationType | undefined>(undefined);
  const [heroCity, setHeroCity] = useState<string | undefined>(undefined);
  const [heroGuests, setHeroGuests] = useState<string | undefined>(undefined);
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  // New states for booking flow
  const [selectedPackageData, setSelectedPackageData] = useState<{
    packageId: string;
    customizations: { addedServices: any[]; removedServiceIds: string[]; totalPrice: number };
  } | null>(null);
  const [vendorSelections, setVendorSelections] = useState<Record<string, string>>({});
  // Payment flow data (works for both package and individual vendor bookings)
  const [paymentData, setPaymentData] = useState<{
    eventDate: string;
    contactInfo: { name: string; phone: string; email: string };
    tokenAmount: number;
    totalAmount: number;
    // Vendor-specific booking (for individual vendor booking flow)
    vendorBooking?: {
      vendorId: string;
      vendorName: string;
      vendorImage: string;
      guestCount: string;
    };
  } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === 'undefined') return null;
    const saved = localStorage.getItem('zelybra_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('zelybra_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('zelybra_compare');
    return saved ? JSON.parse(saved) : [];
  });
  const [bookings, setBookings] = useState<Booking[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('zelybra_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  // Resume Planning Session State
  const [savedPlanningSession, setSavedPlanningSession] = useState<PlanningSession | null>(() => {
    if (typeof window === 'undefined') return null;
    return getPlanningProgress();
  });
  const [showResumeBanner, setShowResumeBanner] = useState(true);

  useEffect(() => {
    localStorage.setItem('zelybra_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('zelybra_compare', JSON.stringify(compareIds));
  }, [compareIds]);

  useEffect(() => {
    localStorage.setItem('zelybra_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('zelybra_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('zelybra_user');
    }
  }, [user]);

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentPage]);

  // Auto-redirect to Onboarding when navigating to Planning with active session
  useEffect(() => {
    if (currentPage === Page.Planning && savedPlanningSession && savedPlanningSession.currentStep > 1) {
      // User has an active session - skip the planning dashboard and go directly to onboarding
      if (savedPlanningSession.celebrationType) {
        setSelectedCelebrationType(savedPlanningSession.celebrationType);
      }
      if (savedPlanningSession.city) {
        setHeroCity(savedPlanningSession.city);
      }
      setCurrentPage(Page.Onboarding);
    }
  }, [currentPage, savedPlanningSession]);

  const handleSearch = (filters: SearchFilters) => {
    setSearchFilters(filters);
    setCurrentPage(Page.Vendors);
  };

  const handleHeroIntent = (data: Partial<OnboardingData>) => {
    setIntentData(data);
    if (data.celebrationType) {
      setSelectedCelebrationType(data.celebrationType);
      setCurrentPage(Page.Onboarding);
    } else {
      setCurrentPage(Page.PlanningSnapshot);
    }
  };

  const handleStartOnboarding = (celebrationType?: CelebrationType, city?: string, guests?: string) => {
    setSelectedCelebrationType(celebrationType);
    setHeroCity(city);
    setHeroGuests(guests);
    setCurrentPage(Page.Onboarding);
  };

  // Resume Planning Handlers
  const handleResumePlanning = () => {
    if (savedPlanningSession) {
      // Set the saved data
      if (savedPlanningSession.celebrationType) {
        setSelectedCelebrationType(savedPlanningSession.celebrationType);
      }
      if (savedPlanningSession.city) {
        setHeroCity(savedPlanningSession.city);
      }
      // Navigate to onboarding
      setCurrentPage(Page.Onboarding);
      setShowResumeBanner(false);
    }
  };

  const handleStartFresh = () => {
    clearPlanningProgress();
    setSavedPlanningSession(null);
    setShowResumeBanner(false);
    setCurrentPage(Page.Onboarding);
  };

  const handleDismissResumeBanner = () => {
    setShowResumeBanner(false);
  };

  // Track vendor views for recently viewed
  const handleVendorView = (vendorId: string) => {
    addRecentlyViewedVendor(vendorId);
    setSelectedVendorId(vendorId);
    setCurrentPage(Page.VendorDetail);
  };

  const handleOnboardingComplete = (data: OnboardingData) => {
    setOnboardingData(data);
    const updatedUser: User = {
      id: user?.id || `user-${Date.now()}`,
      name: user?.name || 'Guest Planner',
      phone: user?.phone || '+91 9999999999',
      email: user?.email,
      city: data.city || 'Mumbai',
      avatar: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
      role: UserRole.User,
      createdAt: user?.createdAt || new Date().toISOString()
    };
    setUser(updatedUser);
    // Go to packages page after onboarding
    setCurrentPage(Page.Packages);
  };

  const handlePackageSelect = (packageId: string, customizations: any) => {
    console.log('Selected package:', packageId, customizations);
    // Store package data and navigate to vendor curation
    setSelectedPackageData({ packageId, customizations });
    setCurrentPage(Page.VendorCuration);
  };

  const handleCurationComplete = (selections: Record<string, string>) => {
    setVendorSelections(selections);
    setCurrentPage(Page.BookingConfirmation);
  };

  // Hybrid flow: when user clicks "Let Zelybra Choose All" in step-by-step view
  const handleAutoSelectAll = (autoSelections: Record<string, string>) => {
    setVendorSelections(autoSelections);
    setCurrentPage(Page.VendorCurationSummary); // Navigate to combined view with pre-filled selections
  };

  const handleBookingConfirm = (bookingData: any) => {
    console.log('Proceeding to payment:', bookingData);
    // Store payment data and navigate to payment page
    setPaymentData({
      eventDate: bookingData.eventDate,
      contactInfo: bookingData.contactInfo,
      tokenAmount: bookingData.tokenAmount,
      totalAmount: bookingData.totalAmount
    });
    setCurrentPage(Page.Payment);
  };

  // Handle proceed to payment from VendorDetail (individual vendor booking)
  const handleVendorProceedToPayment = (data: {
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
  }) => {
    console.log('Proceeding to payment for vendor:', data);
    setPaymentData({
      eventDate: data.eventDate,
      contactInfo: data.contactInfo,
      tokenAmount: data.tokenAmount,
      totalAmount: data.totalAmount,
      vendorBooking: data.vendorBooking
    });
    setCurrentPage(Page.Payment);
  };

  // Called after payment is successful
  const handlePaymentComplete = () => {
    if (!paymentData) return;

    // Check if this is a vendor-specific booking or package booking
    if (paymentData.vendorBooking) {
      // Individual vendor booking
      const newBooking: Booking = {
        id: `b-${Date.now()}`,
        userId: user?.id || 'guest',
        vendorId: paymentData.vendorBooking.vendorId,
        vendorName: paymentData.vendorBooking.vendorName,
        vendorImage: paymentData.vendorBooking.vendorImage,
        celebrationType: onboardingData?.celebrationType || CelebrationType.Wedding,
        eventDate: paymentData.eventDate,
        guestCount: paymentData.vendorBooking.guestCount,
        status: BookingStatus.TokenPaid,
        timeline: [{ status: BookingStatus.TokenPaid, timestamp: new Date().toISOString() }],
        token: {
          amount: paymentData.tokenAmount,
          percentage: 15,
          paidAt: new Date().toISOString(),
          lockedDate: paymentData.eventDate,
          lockedVendorId: paymentData.vendorBooking.vendorId,
          cancellationTerms: 'Free cancellation up to 48 hours before event'
        },
        totalAmount: paymentData.totalAmount,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setBookings([newBooking, ...bookings]);
    } else if (selectedPackageData && onboardingData) {
      // Package booking
      const newBooking: Booking = {
        id: `b-${Date.now()}`,
        userId: user?.id || 'guest',
        vendorId: (Object.values(vendorSelections)[0] as string) || '',
        vendorName: 'Package Booking',
        vendorImage: '',
        packageId: selectedPackageData.packageId,
        celebrationType: onboardingData.celebrationType,
        eventDate: paymentData.eventDate,
        guestCount: onboardingData?.guestRange || '50-100',
        status: BookingStatus.TokenPaid,
        timeline: [{ status: BookingStatus.TokenPaid, timestamp: new Date().toISOString() }],
        token: {
          amount: paymentData.tokenAmount,
          percentage: 10,
          paidAt: new Date().toISOString(),
          lockedDate: paymentData.eventDate,
          lockedVendorId: (Object.values(vendorSelections)[0] as string) || '',
          cancellationTerms: 'Free cancellation up to 48 hours before event'
        },
        totalAmount: paymentData.totalAmount,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setBookings([newBooking, ...bookings]);
    }

    setPaymentData(null); // Clear payment data
    setCurrentPage(Page.Bookings);
  };

  const handleVendorSelect = (id: string) => {
    setSelectedVendorId(id);
    setCurrentPage(Page.VendorDetail);
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const toggleCompare = (id: string) => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(cid => cid !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const renderEmptyPlanningState = () => (
    <div className="min-h-[85vh] flex flex-col items-center justify-start pt-12 md:pt-16 pb-16 px-4 sm:px-6 font-inter bg-stone-50">
      <div className="max-w-3xl w-full text-center">
        {/* Semantic Badge - Step Indicator */}
        <div className="inline-flex items-center gap-2 bg-pink-50 border border-pink-100 rounded-full px-4 py-1.5 mb-8">
          <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-semibold text-pink-600 uppercase tracking-wider">Planning · Step 1</span>
        </div>

        {/* Outcome-Oriented Headline */}
        <div className="space-y-2 mb-6">
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-stone-900 leading-tight tracking-tight">
            Your Personal Wedding Plan
          </h1>
          <p className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-pink-600">
            Built Around You
          </p>
        </div>

        {/* Scannable Subtext - Two Layers */}
        <div className="space-y-2 mb-8">
          <p className="text-stone-700 text-lg md:text-xl font-medium max-w-xl mx-auto">
            Answer a few questions to unlock your personalized plan in under 2 minutes.
          </p>
          <p className="text-stone-400 text-sm md:text-base max-w-md mx-auto">
            Budget breakdown, timeline, and curated vendor matches—automatically.
          </p>
        </div>

        {/* Primary CTA - Human Copy */}
        <div className="flex flex-col items-center gap-3 mb-4">
          <button
            onClick={() => setCurrentPage(Page.Onboarding)}
            className="w-full sm:w-auto bg-stone-900 text-white px-10 sm:px-14 py-5 rounded-2xl font-bold text-base hover:bg-pink-600 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-pink-200/50 active:scale-[0.98] flex items-center justify-center gap-3 group"
          >
            Start My Wedding Plan
            <ArrowRight size={20} className="group-hover:transtone-x-1 transition-transform" />
          </button>
        </div>

        {/* Step & Time Reassurance */}
        <p className="text-stone-400 text-sm mb-12">
          Step 1 of 3 • Takes about 2 minutes
        </p>

        {/* Visual Divider */}
        <div className="w-full max-w-lg mx-auto h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent mb-10"></div>

        {/* Feature Cards - Outcome-Focused */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: <ShieldCheck size={22} />,
              label: "Real Vendor Data",
              desc: "No guesswork. Real vendor data from 5,000+ weddings."
            },
            {
              icon: <Clock size={22} />,
              label: "Clear Timeline",
              desc: "Know exactly what to do—and when to do it."
            },
            {
              icon: <Zap size={22} />,
              label: "Smarter Spending",
              desc: "Spend smarter without cutting corners."
            }
          ].map((feature, i) => (
            <div key={i} className="text-left p-6 bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center text-pink-600 mb-4">
                {feature.icon}
              </div>
              <div className="text-sm font-bold text-stone-900 mb-1.5">{feature.label}</div>
              <p className="text-sm text-stone-500 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (currentPage) {
      case Page.Home:
        return (
          <>
            {/* Resume Planning Banner - show if there's an incomplete session */}
            {savedPlanningSession && showResumeBanner && savedPlanningSession.currentStep > 1 && (
              <div className="max-w-7xl mx-auto px-6 pt-6">
                <ResumePlanningBanner
                  session={savedPlanningSession}
                  onResume={handleResumePlanning}
                  onStartFresh={handleStartFresh}
                  onDismiss={handleDismissResumeBanner}
                />
              </div>
            )}
            <Hero
              onSearch={(filters) => {
                setSearchFilters({ category: '', city: '', guests: '', budget: '', ...filters });
                setCurrentPage(Page.Vendors);
              }}
              onStartOnboarding={handleStartOnboarding}
            />
            <IntentReinforcementStrip />
            <ScrollAnchor label="Premium vendors" />
            <ZelybraChoice onVendorSelect={handleVendorView} onViewAll={() => { setSearchFilters({ featured: true }); setCurrentPage(Page.Vendors); }} />
            {/* Recently Viewed Section */}
            <RecentlyViewedSection
              onVendorSelect={handleVendorView}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              compareIds={compareIds}
              onToggleCompare={toggleCompare}
            />
            <ScrollAnchor label="Browse categories" />
            <CategoryGrid onCategorySelect={(cat) => handleSearch({ category: cat, city: '', guests: '', budget: '' })} />
            <ScrollAnchor label="Real celebrations" />
            <RealWeddings onViewAllStories={() => setCurrentPage(Page.Inspiration)} />
            <TrustSafetyStrip />
          </>
        );
      case Page.PlanningSnapshot:
        return intentData ? (
          <ValuePreview
            data={intentData}
            onConfirm={() => setCurrentPage(Page.Onboarding)}
            onExplore={() => {
              setSearchFilters({ city: intentData.city || '', budget: (intentData as OnboardingData & { budget?: string }).budget || '', guests: (intentData as OnboardingData & { guestCount?: string }).guestCount || intentData.guestRange || '', category: '' });
              setCurrentPage(Page.Vendors);
            }}
          />
        ) : <Hero onSearch={(filters) => { setSearchFilters({ ...filters, category: '', budget: '' }); setCurrentPage(Page.Vendors); }} onStartOnboarding={() => setCurrentPage(Page.Onboarding)} />;
      case Page.Onboarding:
        return <OnboardingFlow onComplete={handleOnboardingComplete} initialCelebrationType={selectedCelebrationType} initialCity={heroCity} initialGuests={heroGuests} />;
      case Page.Packages:
        return onboardingData ? (
          <PackageSelector
            celebrationType={onboardingData.celebrationType}
            guestRange={onboardingData.guestRange}
            city={onboardingData.city}
            onPackageSelect={handlePackageSelect}
            onBack={() => setCurrentPage(Page.Onboarding)}
          />
        ) : (
          <PackageSelector
            celebrationType={selectedCelebrationType || CelebrationType.Birthday}
            guestRange="50-100"
            onPackageSelect={handlePackageSelect}
          />
        );
      case Page.VendorCuration:
        return selectedPackageData && onboardingData ? (
          <VendorCurationStepByStep
            packageId={selectedPackageData.packageId}
            customizations={selectedPackageData.customizations}
            celebrationType={onboardingData.celebrationType}
            city={onboardingData.city}
            onComplete={handleCurationComplete}
            onBack={() => setCurrentPage(Page.Packages)}
            onAutoSelectAll={handleAutoSelectAll} // Hybrid flow trigger
          />
        ) : null;
      case Page.VendorCurationSummary:
        // Combined view with pre-filled selections (from "Let Zelybra Choose All")
        return selectedPackageData && onboardingData ? (
          <VendorCurationCombined
            packageId={selectedPackageData.packageId}
            customizations={selectedPackageData.customizations}
            celebrationType={onboardingData.celebrationType}
            city={onboardingData.city}
            initialSelections={vendorSelections}
            onComplete={handleCurationComplete}
            onBack={() => setCurrentPage(Page.VendorCuration)}
          />
        ) : null;
      case Page.BookingConfirmation:
        return selectedPackageData && onboardingData ? (
          <BookingConfirmation
            packageId={selectedPackageData.packageId}
            customizations={selectedPackageData.customizations}
            vendorSelections={vendorSelections}
            celebrationType={onboardingData.celebrationType}
            city={onboardingData.city}
            onConfirm={handleBookingConfirm}
            onBack={() => setCurrentPage(Page.VendorCuration)}
          />
        ) : null;
      case Page.Payment:
        // Handle both package bookings and individual vendor bookings
        if (paymentData) {
          // Vendor booking (individual vendor)
          if (paymentData.vendorBooking) {
            return (
              <PaymentPage
                eventDate={paymentData.eventDate}
                contactInfo={paymentData.contactInfo}
                tokenAmount={paymentData.tokenAmount}
                totalAmount={paymentData.totalAmount}
                vendorBooking={paymentData.vendorBooking}
                onPaymentComplete={handlePaymentComplete}
                onBack={() => setCurrentPage(Page.VendorDetail)}
              />
            );
          }
          // Package booking
          if (selectedPackageData && onboardingData) {
            return (
              <PaymentPage
                packageId={selectedPackageData.packageId}
                customizations={selectedPackageData.customizations}
                vendorSelections={vendorSelections}
                celebrationType={onboardingData.celebrationType}
                eventDate={paymentData.eventDate}
                contactInfo={paymentData.contactInfo}
                tokenAmount={paymentData.tokenAmount}
                totalAmount={paymentData.totalAmount}
                onPaymentComplete={handlePaymentComplete}
                onBack={() => setCurrentPage(Page.BookingConfirmation)}
              />
            );
          }
        }
        return null;
      case Page.Planning:
        return (user as (User & { onboardingComplete?: boolean }) | null)?.onboardingComplete ? (
          <PlanningDashboard user={user} onVendorSelect={handleVendorSelect} />
        ) : renderEmptyPlanningState();
      case Page.Vendors:
        return (
          <VendorListings
            initialFilters={searchFilters || undefined}
            onVendorSelect={handleVendorSelect}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            compareIds={compareIds}
            onToggleCompare={toggleCompare}
            onOpenCompare={() => setCurrentPage(Page.Compare)}
          />
        );
      case Page.VendorDetail:
        return selectedVendorId ? (
          <VendorDetail
            vendorId={selectedVendorId}
            onBack={() => setCurrentPage(Page.Vendors)}
            isFavorite={favorites.includes(selectedVendorId)}
            onToggleFavorite={() => toggleFavorite(selectedVendorId)}
            user={user}
            onRequestAuth={() => setIsAuthModalOpen(true)}
            onBookingCreated={(b) => setBookings([{ ...b, id: `b-${Date.now()}`, status: BookingStatus.TokenPaid }, ...bookings])}
            onProceedToPayment={handleVendorProceedToPayment}
            onVendorSelect={handleVendorSelect}
          />
        ) : null;
      case Page.Compare:
        return <ComparisonView compareIds={compareIds} onBack={() => setCurrentPage(Page.Vendors)} onVendorSelect={handleVendorSelect} onRemove={toggleCompare} />;
      case Page.Profile:
        return user ? (
          <ProfileView
            user={user}
            onLogout={() => setUser(null)}
            bookings={bookings}
            onNavigate={(page) => {
              if (page === 'bookings') setCurrentPage(Page.Bookings);
              else if (page === 'favorites') setCurrentPage(Page.Favorites);
              else if (page === 'home') setCurrentPage(Page.Home);
            }}
          />
        ) : (
          <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 sm:px-6 font-inter bg-stone-50">
            <div className="max-w-md w-full text-center">
              <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Sparkles size={32} className="text-pink-600" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mb-3">Sign in to Zelybra</h1>
              <p className="text-stone-500 mb-8">Sign in to save your favorites, track bookings, and get personalized recommendations.</p>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="w-full bg-gradient-to-r from-pink-600 to-fuchsia-600 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-pink-600/30 hover:shadow-xl transition-all"
              >
                Sign In / Create Account
              </button>
              <button
                onClick={() => setCurrentPage(Page.Home)}
                className="mt-4 text-stone-500 hover:text-stone-700 text-sm font-medium"
              >
                Continue as Guest
              </button>
            </div>
          </div>
        );
      case Page.Bookings:
        return <MyBookings bookings={bookings} setPage={setCurrentPage} />;
      case Page.Favorites:
        return (
          <FavoritesView
            favoriteIds={favorites}
            onVendorSelect={handleVendorSelect}
            onRemoveFavorite={toggleFavorite}
            compareIds={compareIds}
            onToggleCompare={toggleCompare}
            onOpenCompare={() => setCurrentPage(Page.Compare)}
          />
        );
      case Page.Inspiration:
        return (
          <InspirationPage
            onSelectCelebration={(type) => {
              setSelectedCelebrationType(type);
              setCurrentPage(Page.Onboarding);
            }}
          />
        );
      case Page.Services:
        return (
          <ServicesPage
            onCategorySelect={(category) => {
              setSearchFilters({ category, city: '', guests: '', budget: '' });
              setCurrentPage(Page.Vendors);
            }}
            onStartPlanning={() => setCurrentPage(Page.Onboarding)}
            onContactUs={() => setIsAuthModalOpen(true)}
          />
        );
      default:
        return <Hero onSearch={handleSearch} onStartOnboarding={() => setCurrentPage(Page.Onboarding)} />;
    }
  };

  // Determine if planning banner should show
  const showPlanningBanner = [Page.Vendors, Page.VendorDetail, Page.Favorites, Page.Compare].includes(currentPage);

  return (
    <PlanningProvider>
      <div className="min-h-screen flex flex-col bg-stone-25">
        <Navbar current={currentPage} setPage={setCurrentPage} favoritesCount={favorites.length} bookingsCount={bookings.length} user={user} onAuthClick={() => setIsAuthModalOpen(true)} />
        {showPlanningBanner && <PlanningBanner onEdit={() => setCurrentPage(Page.Home)} />}
        <main className="flex-grow pb-24 lg:pb-0">{renderContent()}</main>
        {currentPage !== Page.VendorDetail && (
          <BottomNav current={currentPage} setPage={setCurrentPage} favoritesCount={favorites.length} bookingsCount={bookings.length} hasUser={!!user} />
        )}
        <Footer />
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onLogin={setUser} />
      </div>
    </PlanningProvider>
  );
};

export default App;

