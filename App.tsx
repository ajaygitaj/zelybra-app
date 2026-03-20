'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Page, SearchFilters, User, Booking, OnboardingData, UserRole, BookingStatus, CelebrationType, GuestRange } from './types';
import { useUserConversations } from '@/hooks/useMessages';
import { authClient } from '@/lib/auth-client';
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
import LocationModal from './components/LocationModal';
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
import LiveEventsPage from './components/LiveEventsPage';
import FloatingChatButton from './components/FloatingChatButton';
import PlanningBanner from './components/PlanningBanner';
import ZelybraChoice from './components/ZelybraChoice';
import ResumePlanningBanner from './components/ResumePlanningBanner';
import RecentlyViewedSection from './components/RecentlyViewedSection';
import ScrollAnchor from './components/ScrollAnchor';
import {
  getPlanningProgress,
  clearPlanningProgress,
  addRecentlyViewedVendor,
  hasActiveSession,
  PlanningSession
} from './services/sessionPersistence';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Clock } from 'lucide-react';

// ─── Navigation history type ─────────────────────────────────────────────────
type NavSnapshot = { page: Page; vendorId: string | null; filters: SearchFilters | null; scrollY: number };

/** Compute URL hash for a given page + state */
function computeHash(page: Page, vendorId: string | null, filters: SearchFilters | null): string {
  if (page === Page.Vendors) {
    const p = new URLSearchParams();
    if (filters?.city) p.set('city', filters.city);
    if (filters?.category) p.set('cat', filters.category);
    return `vendors${p.toString() ? '?' + p.toString() : ''}`;
  }
  if (page === Page.VendorDetail && vendorId) return `vendor?id=${encodeURIComponent(vendorId)}`;
  const map: Partial<Record<Page, string>> = {
    [Page.Favorites]: 'favorites', [Page.Profile]: 'profile',
    [Page.Bookings]: 'bookings', [Page.Inspiration]: 'inspiration', [Page.LiveEvents]: 'live-events',
  };
  return map[page] ?? 'home';
}

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [searchFilters, setSearchFilters] = useState<SearchFilters | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(
    () => localStorage.getItem('zelybra_city')
  );
  const [showLocationModal, setShowLocationModal] = useState(false);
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

  // On mount, validate the actual Better Auth session against localStorage.
  // The vendor portal shares the same domain/cookie — if a vendor logged in,
  // the session cookie changes without updating localStorage, causing API calls
  // to use the wrong user ID. This syncs the SPA state with the real session.
  useEffect(() => {
    authClient.getSession().then((result) => {
      const sessionUser = result.data?.user;

      if (!sessionUser) {
        setUser(null);
        return;
      }

      const storedRaw = localStorage.getItem('zelybra_user');
      const localUser: User | null = storedRaw ? JSON.parse(storedRaw) : null;

      if (!localUser || localUser.id !== sessionUser.id) {
        const role = (sessionUser as Record<string, unknown>).role as string;
        if (role === 'vendor' || role === 'admin') {
          // Vendor/admin session active — clear customer state
          setUser(null);
        } else {
          // Different customer session — sync SPA user from session data
          setUser({
            id: sessionUser.id,
            name: sessionUser.name ?? '',
            phone: (sessionUser as Record<string, unknown>).phone as string ?? '',
            email: sessionUser.email ?? undefined,
            city: (sessionUser as Record<string, unknown>).city as string ?? 'Mumbai',
            avatar: sessionUser.image ?? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
            role: UserRole.User,
            createdAt: new Date().toISOString(),
          });
        }
      }
      // If localUser.id === sessionUser.id → already in sync, no change needed
    });
  }, []);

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

  // ─── Navigation history stack ───────────────────────────────────────────────
  const [pageHistory, setPageHistory] = useState<NavSnapshot[]>([]);

  const pendingScrollY = useRef<number | null>(null);

  /** Navigate forward — saves current state so navigateBack can restore it */
  const navigateTo = (page: Page, opts?: { vendorId?: string | null; filters?: SearchFilters | null; fromFilters?: SearchFilters | null }) => {
    const newVendorId = opts?.vendorId !== undefined ? (opts.vendorId ?? null) : selectedVendorId;
    const newFilters = opts?.filters !== undefined ? opts.filters : searchFilters;
    const filtersForHistory = opts?.fromFilters !== undefined ? opts.fromFilters : searchFilters;
    window.history.pushState(null, '', `#${computeHash(page, newVendorId, newFilters)}`);
    setPageHistory(h => [...h, { page: currentPage, vendorId: selectedVendorId, filters: filtersForHistory, scrollY: window.scrollY }]);
    if (opts?.vendorId !== undefined) setSelectedVendorId(opts.vendorId ?? null);
    if (opts?.filters !== undefined) setSearchFilters(opts.filters);
    setCurrentPage(page);
  };

  /** Go back to the previous snapshot (preserves vendor/filters/scroll context) */
  const navigateBack = () => {
    const snap = pageHistory[pageHistory.length - 1];
    if (!snap) { setCurrentPage(Page.Home); return; }
    setPageHistory(h => h.slice(0, -1));
    if (snap.vendorId !== undefined) setSelectedVendorId(snap.vendorId);
    if (snap.filters !== undefined) setSearchFilters(snap.filters);
    pendingScrollY.current = snap.scrollY;
    setCurrentPage(snap.page);
  };

  const { data: msgThreads = [] } = useUserConversations(!!user);
  const totalUnreadMessages = (msgThreads as Array<{ unreadCount?: number }>).reduce((s, t) => s + (t.unreadCount ?? 0), 0);

  /** Top-level nav (Navbar / BottomNav) — saves current state so browser back can return here */
  const resetTo = (page: Page) => {
    if (page === Page.Messaging) {
      window.location.href = '/messages';
      return;
    }
    window.history.pushState(null, '', `#${computeHash(page, null, null)}`);
    if (page !== currentPage) {
      setPageHistory(h => [...h, { page: currentPage, vendorId: selectedVendorId, filters: searchFilters, scrollY: window.scrollY }]);
    }
    setCurrentPage(page);
  };

  // Keep a stable ref to navigateBack so the popstate listener always calls the latest version
  const navigateBackRef = useRef(navigateBack);
  useEffect(() => { navigateBackRef.current = navigateBack; });

  // ─── URL hash sync ───────────────────────────────────────────────────────────

  // Browser back/forward button — delegate to our internal history stack
  useEffect(() => {
    const handler = () => navigateBackRef.current();
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  // On mount: restore app state from URL hash (enables reload persistence + deep links)
  useEffect(() => {
    const hash = window.location.hash.slice(1); // strip leading #
    if (!hash) return;
    const [path, qs] = hash.split('?');
    const p = new URLSearchParams(qs || '');
    if (path === 'vendors') {
      const filters: SearchFilters = { city: p.get('city') || '', category: p.get('cat') || '' };
      setSearchFilters(filters);
      setCurrentPage(Page.Vendors);
    } else if (path === 'vendor') {
      const id = p.get('id');
      if (id) { setSelectedVendorId(id); setCurrentPage(Page.VendorDetail); }
    } else if (path === 'favorites') {
      setCurrentPage(Page.Favorites);
    } else if (path === 'profile') {
      setCurrentPage(Page.Profile);
    } else if (path === 'bookings') {
      setCurrentPage(Page.Bookings);
    } else if (path === 'inspiration') {
      setCurrentPage(Page.Inspiration);
    } else if (path === 'live-events') {
      setCurrentPage(Page.LiveEvents);
    } else if (path === 'planning') {
      setCurrentPage(Page.Planning);
    } else if (path === 'onboarding') {
      setCurrentPage(Page.Onboarding);
    } else if (path === 'packages') {
      setCurrentPage(Page.Packages);
    }
  }, []); // run once on mount only

  // On every navigation change: write current state to URL hash
  useEffect(() => {
    let hash = 'home';
    if (currentPage === Page.Vendors) {
      const p = new URLSearchParams();
      if (searchFilters?.city) p.set('city', searchFilters.city);
      if (searchFilters?.category) p.set('cat', searchFilters.category);
      hash = `vendors${p.toString() ? '?' + p.toString() : ''}`;
    } else if (currentPage === Page.VendorDetail && selectedVendorId) {
      hash = `vendor?id=${encodeURIComponent(selectedVendorId)}`;
    } else if (currentPage === Page.Favorites) {
      hash = 'favorites';
    } else if (currentPage === Page.Profile) {
      hash = 'profile';
    } else if (currentPage === Page.Bookings) {
      hash = 'bookings';
    } else if (currentPage === Page.Inspiration) {
      hash = 'inspiration';
    } else if (currentPage === Page.LiveEvents) {
      hash = 'live-events';
    } else if (currentPage === Page.Planning || currentPage === Page.PlanningSnapshot) {
      hash = 'planning';
    } else if (currentPage === Page.Onboarding) {
      hash = 'onboarding';
    } else if (currentPage === Page.Packages) {
      hash = 'packages';
    }
    window.history.replaceState(null, '', `#${hash}`);
  }, [currentPage, selectedVendorId, searchFilters]);

  // ─── localStorage sync ───────────────────────────────────────────────────────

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

  // Scroll to top on forward navigation; restore position on back navigation
  useEffect(() => {
    if (pendingScrollY.current !== null) {
      const y = pendingScrollY.current;
      pendingScrollY.current = null;
      requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }));
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [currentPage]);

  // Auto-redirect removed intentionally to prevent infinite redirect loop

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleSearch = (filters: SearchFilters) => {
    navigateTo(Page.Vendors, { filters });
  };

  const handleHeroIntent = (data: Partial<OnboardingData>) => {
    setIntentData(data);
    if (data.celebrationType) {
      setSelectedCelebrationType(data.celebrationType);
      navigateTo(Page.Onboarding);
    } else {
      navigateTo(Page.PlanningSnapshot);
    }
  };

  const handleStartOnboarding = (celebrationType?: CelebrationType, city?: string, guests?: string) => {
    setSelectedCelebrationType(celebrationType);
    setHeroCity(city);
    setHeroGuests(guests);
    navigateTo(Page.Onboarding);
  };

  // Resume Planning Handlers
  const handleResumePlanning = () => {
    if (savedPlanningSession) {
      if (savedPlanningSession.celebrationType) {
        setSelectedCelebrationType(savedPlanningSession.celebrationType);
      }
      if (savedPlanningSession.city) {
        setHeroCity(savedPlanningSession.city);
      }
      navigateTo(Page.Onboarding);
      setShowResumeBanner(false);
    }
  };

  const handleStartFresh = () => {
    clearPlanningProgress();
    setSavedPlanningSession(null);
    setShowResumeBanner(false);
    navigateTo(Page.Onboarding);
  };

  const handleDismissResumeBanner = () => {
    setShowResumeBanner(false);
  };

  // Track vendor views for recently viewed
  const handleVendorView = (vendorId: string) => {
    addRecentlyViewedVendor(vendorId);
    navigateTo(Page.VendorDetail, { vendorId });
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
      createdAt: user?.createdAt || new Date().toISOString(),
      onboardingComplete: true
    };
    setUser(updatedUser);
    navigateTo(Page.Planning);
  };

  const handlePackageSelect = (packageId: string, customizations: any) => {
    console.log('Selected package:', packageId, customizations);
    setSelectedPackageData({ packageId, customizations });

    // If onboardingData is null (e.g. user came from dashboard banner), hydrate it from session
    if (!onboardingData) {
      const session = getPlanningProgress();
      if (session) {
        const hydrated: OnboardingData = {
          celebrationType: session.celebrationType || CelebrationType.Birthday,
          city: session.city || selectedCity || 'Mumbai',
          eventDate: session.eventDate || '',
          guestRange: (session.guestRange || '50-100') as GuestRange,
          budgetRange: session.budgetRange || '₹25K-50K',
        };
        setOnboardingData(hydrated);
      }
    }

    navigateTo(Page.VendorCuration);
  };

  const handleCurationComplete = (selections: Record<string, string>) => {
    setVendorSelections(selections);
    navigateTo(Page.BookingConfirmation);
  };

  // Hybrid flow: when user clicks "Let Zelybra Choose All" in step-by-step view
  const handleAutoSelectAll = (autoSelections: Record<string, string>) => {
    setVendorSelections(autoSelections);
    navigateTo(Page.VendorCurationSummary);
  };

  const handleBookingConfirm = (bookingData: any) => {
    console.log('Proceeding to payment:', bookingData);
    setPaymentData({
      eventDate: bookingData.eventDate,
      contactInfo: bookingData.contactInfo,
      tokenAmount: bookingData.tokenAmount,
      totalAmount: bookingData.totalAmount
    });
    navigateTo(Page.Payment);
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
    navigateTo(Page.Payment);
  };

  // Called after payment is successful
  const handlePaymentComplete = () => {
    if (!paymentData) return;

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

    setPaymentData(null);
    navigateTo(Page.Bookings);
  };

  const handleCityChange = (city: string) => {
    localStorage.setItem('zelybra_city', city);
    setSelectedCity(city);
    setSearchFilters(prev => ({ ...prev, city }));
    setShowLocationModal(false);
  };

  const handleVendorSelect = (id: string, currentFilters?: { city: string; category: string }) => {
    const fromFilters = currentFilters
      ? { ...searchFilters, city: currentFilters.city, category: currentFilters.category }
      : searchFilters;
    navigateTo(Page.VendorDetail, { vendorId: id, fromFilters });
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
        <div className="inline-flex items-center gap-2 bg-pink-50 border border-pink-100 rounded-full px-4 py-1.5 mb-8">
          <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-semibold text-pink-600 uppercase tracking-wider">Planning · Step 1</span>
        </div>

        <div className="space-y-2 mb-6">
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-stone-900 leading-tight tracking-tight">
            Your Celebration Plan
          </h1>
          <p className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-pink-600">
            Personalized. Effortless.
          </p>
        </div>

        <div className="space-y-2 mb-8">
          <p className="text-stone-700 text-lg md:text-xl font-medium max-w-xl mx-auto">
            Answer a few questions to unlock your personalized plan in under 2 minutes.
          </p>
          <p className="text-stone-400 text-sm md:text-base max-w-md mx-auto">
            Budget breakdown, timeline, and curated vendor matches—automatically.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 mb-4">
          <button
            onClick={() => navigateTo(Page.Onboarding)}
            className="w-full sm:w-auto bg-stone-900 text-white px-10 sm:px-14 py-5 rounded-2xl font-bold text-base hover:bg-pink-600 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-pink-200/50 active:scale-[0.98] flex items-center justify-center gap-3 group"
          >
            Start Planning
            <ArrowRight size={20} className="group-hover:transtone-x-1 transition-transform" />
          </button>
        </div>

        <p className="text-stone-400 text-sm mb-12">
          Step 1 of 5 • Takes about 2 minutes
        </p>

        <div className="w-full max-w-lg mx-auto h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent mb-10"></div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: <ShieldCheck size={22} />,
              label: "Real Vendor Data",
              desc: "No guesswork. Real vendor data from 5,000+ celebrations."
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
                navigateTo(Page.Vendors, { filters: { category: '', city: '', guests: '', budget: '', ...filters } });
              }}
              onStartOnboarding={handleStartOnboarding}
            />
            <IntentReinforcementStrip />
            <ScrollAnchor label="Premium vendors" />
            <ZelybraChoice onVendorSelect={handleVendorView} onViewAll={() => navigateTo(Page.Vendors, { filters: { featured: true } })} />
            <RecentlyViewedSection
              onVendorSelect={handleVendorView}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              compareIds={compareIds}
              onToggleCompare={toggleCompare}
            />
            <ScrollAnchor label="Browse categories" />
            <CategoryGrid onCategorySelect={(cat) => navigateTo(Page.Vendors, { filters: { category: cat, city: '', guests: '', budget: '' } })} />
            <ScrollAnchor label="Real celebrations" />
            <RealWeddings onViewAllStories={() => navigateTo(Page.Inspiration)} />
            <TrustSafetyStrip />
          </>
        );
      case Page.PlanningSnapshot:
        return intentData ? (
          <ValuePreview
            data={intentData}
            onConfirm={() => navigateTo(Page.Onboarding)}
            onExplore={() => {
              navigateTo(Page.Vendors, {
                filters: {
                  city: intentData.city || '',
                  budget: (intentData as OnboardingData & { budget?: string }).budget || '',
                  guests: (intentData as OnboardingData & { guestCount?: string }).guestCount || intentData.guestRange || '',
                  category: ''
                }
              });
            }}
          />
        ) : <Hero onSearch={(filters) => navigateTo(Page.Vendors, { filters: { ...filters, category: '', budget: '' } })} onStartOnboarding={() => navigateTo(Page.Onboarding)} />;
      case Page.Onboarding:
        return <OnboardingFlow onComplete={handleOnboardingComplete} initialCelebrationType={selectedCelebrationType} initialCity={heroCity} initialGuests={heroGuests} />;
      case Page.Packages: {
        // Hydrate onboardingData from session if not yet set
        const effectiveData = onboardingData || (() => {
          const session = getPlanningProgress();
          if (session) {
            return {
              celebrationType: session.celebrationType || CelebrationType.Birthday,
              city: session.city || selectedCity || 'Mumbai',
              eventDate: session.eventDate || '',
              guestRange: (session.guestRange || '50-100') as GuestRange,
              budgetRange: session.budgetRange || '₹25K-50K',
            } as OnboardingData;
          }
          return null;
        })();

        return effectiveData ? (
          <PackageSelector
            celebrationType={effectiveData.celebrationType}
            guestRange={effectiveData.guestRange}
            city={effectiveData.city}
            onPackageSelect={handlePackageSelect}
            onBack={() => navigateTo(Page.Planning)}
          />
        ) : (
          <PackageSelector
            celebrationType={selectedCelebrationType || CelebrationType.Birthday}
            guestRange="50-100"
            onPackageSelect={handlePackageSelect}
            onBack={() => navigateTo(Page.Planning)}
          />
        );
      }
      case Page.VendorCuration:
        return selectedPackageData && onboardingData ? (
          <VendorCurationStepByStep
            packageId={selectedPackageData.packageId}
            customizations={selectedPackageData.customizations}
            celebrationType={onboardingData.celebrationType}
            city={onboardingData.city}
            onComplete={handleCurationComplete}
            onBack={() => navigateTo(Page.Packages)}
            onAutoSelectAll={handleAutoSelectAll}
          />
        ) : null;
      case Page.VendorCurationSummary:
        return selectedPackageData && onboardingData ? (
          <VendorCurationCombined
            packageId={selectedPackageData.packageId}
            customizations={selectedPackageData.customizations}
            celebrationType={onboardingData.celebrationType}
            city={onboardingData.city}
            initialSelections={vendorSelections}
            onComplete={handleCurationComplete}
            onBack={() => navigateTo(Page.VendorCuration)}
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
            onBack={() => navigateTo(Page.VendorCuration)}
          />
        ) : null;
      case Page.Payment:
        if (paymentData) {
          if (paymentData.vendorBooking) {
            return (
              <PaymentPage
                eventDate={paymentData.eventDate}
                contactInfo={paymentData.contactInfo}
                tokenAmount={paymentData.tokenAmount}
                totalAmount={paymentData.totalAmount}
                vendorBooking={paymentData.vendorBooking}
                onPaymentComplete={handlePaymentComplete}
                onBack={() => navigateTo(Page.VendorDetail)}
              />
            );
          }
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
                onBack={() => navigateTo(Page.BookingConfirmation)}
              />
            );
          }
        }
        return null;
      case Page.Planning:
        return ((user as (User & { onboardingComplete?: boolean }) | null)?.onboardingComplete || hasActiveSession()) ? (
          <PlanningDashboard user={user} onVendorSelect={handleVendorSelect} setPage={navigateTo} />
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
            onOpenCompare={() => navigateTo(Page.Compare)}
            onBack={navigateBack}
            defaultCity={selectedCity ?? ''}
          />
        );
      case Page.VendorDetail:
        return selectedVendorId ? (
          <VendorDetail
            vendorId={selectedVendorId}
            onBack={navigateBack}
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
        return <ComparisonView compareIds={compareIds} onBack={navigateBack} onVendorSelect={handleVendorSelect} onRemove={toggleCompare} />;
      case Page.Profile:
        return user ? (
          <ProfileView
            user={user}
            onLogout={() => setUser(null)}
            bookings={bookings}
            onNavigate={(page) => {
              if (page === 'bookings') navigateTo(Page.Bookings);
              else if (page === 'favorites') navigateTo(Page.Favorites);
              else if (page === 'home') resetTo(Page.Home);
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
                onClick={() => resetTo(Page.Home)}
                className="mt-4 text-stone-500 hover:text-stone-700 text-sm font-medium"
              >
                Continue as Guest
              </button>
            </div>
          </div>
        );
      case Page.Bookings:
        return <MyBookings bookings={bookings} setPage={resetTo} />;
      case Page.Favorites:
        return (
          <FavoritesView
            favoriteIds={favorites}
            onVendorSelect={handleVendorSelect}
            onRemoveFavorite={toggleFavorite}
            compareIds={compareIds}
            onToggleCompare={toggleCompare}
            onOpenCompare={() => navigateTo(Page.Compare)}
          />
        );
      case Page.Inspiration:
        return (
          <InspirationPage
            onBack={navigateBack}
            setPage={resetTo}
          />
        );
      case Page.LiveEvents:
        return (
          <LiveEventsPage setPage={resetTo} />
        );
      default:
        return <Hero onSearch={handleSearch} onStartOnboarding={() => navigateTo(Page.Onboarding)} />;
    }
  };

  const showPlanningBanner = [Page.Vendors, Page.VendorDetail, Page.Favorites, Page.Compare].includes(currentPage);

  return (
    <PlanningProvider>
      <div className="min-h-screen flex flex-col bg-stone-25">
        <Navbar current={currentPage} setPage={resetTo} favoritesCount={favorites.length} bookingsCount={bookings.length} user={user} onAuthClick={() => setIsAuthModalOpen(true)} selectedCity={selectedCity} onChangeCity={() => setShowLocationModal(true)} unreadMessagesCount={totalUnreadMessages} />
        {showPlanningBanner && <PlanningBanner onEdit={() => resetTo(Page.Home)} />}
        <main className="flex-grow pb-24 lg:pb-0">{renderContent()}</main>
        {currentPage !== Page.VendorDetail && (
          <BottomNav current={currentPage} setPage={resetTo} favoritesCount={favorites.length} bookingsCount={bookings.length} hasUser={!!user} />
        )}
        <Footer />
        <FloatingChatButton user={user} onOpenMessages={() => { window.location.href = '/messages'; }} />
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onLogin={setUser} />
        {showLocationModal && (
          <LocationModal
            onSelect={handleCityChange}
            onClose={() => setShowLocationModal(false)}
            currentCity={selectedCity ?? undefined}
          />
        )}
      </div>
    </PlanningProvider>
  );
};

export default App;
