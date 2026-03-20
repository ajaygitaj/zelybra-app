/**
 * Session Persistence Service
 * Handles localStorage-based persistence for planning sessions and browsing history
 */

import { CelebrationType, OnboardingData, BudgetRange, GuestRange } from '../types';

// Storage Keys
const STORAGE_KEYS = {
    PLANNING_SESSION: 'zelybra_planning_session',
    BROWSING_CONTEXT: 'zelybra_browsing_context',
    RECENTLY_VIEWED: 'zelybra_recently_viewed',
};

// Interfaces
export interface PlanningSession {
    id: string;
    startedAt: string;
    lastUpdatedAt: string;
    isCompleted: boolean;

    // Onboarding progress
    currentStep: number;
    totalSteps: number;

    // Saved selections
    celebrationType?: CelebrationType;
    city?: string;
    eventDate?: string;
    guestRange?: GuestRange;
    budgetRange?: BudgetRange;

    // Package selection
    selectedPackageId?: string;
    customizations?: {
        addedServices: any[];
        removedServiceIds: string[];
        totalPrice: number;
    };
    vendorSelections?: Record<string, string>;
}

export interface BrowsingContext {
    lastFilters: {
        category?: string;
        city?: string;
        priceRange?: string;
        celebrationType?: CelebrationType;
    };
    compareIds: string[];
    lastVisitedPage?: string;
    timestamp: string;
}

export interface RecentlyViewedVendor {
    vendorId: string;
    viewedAt: string;
}

// Maximum items to store
const MAX_RECENTLY_VIEWED = 15;
const SESSION_EXPIRY_DAYS = 30;

// ============================================
// PLANNING SESSION FUNCTIONS
// ============================================

/**
 * Generate a unique session ID
 */
const generateSessionId = (): string => {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Check if a session has expired
 */
const isSessionExpired = (session: PlanningSession): boolean => {
    const lastUpdated = new Date(session.lastUpdatedAt);
    const now = new Date();
    const diffDays = (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays > SESSION_EXPIRY_DAYS;
};

/**
 * Save planning progress to localStorage
 */
export const savePlanningProgress = (data: Partial<PlanningSession>): PlanningSession => {
    const existing = getPlanningProgress();

    const session: PlanningSession = {
        id: existing?.id || generateSessionId(),
        startedAt: existing?.startedAt || new Date().toISOString(),
        lastUpdatedAt: new Date().toISOString(),
        isCompleted: false,
        currentStep: 1,
        totalSteps: 5,
        ...existing,
        ...data,
    };

    try {
        localStorage.setItem(STORAGE_KEYS.PLANNING_SESSION, JSON.stringify(session));
    } catch (e) {
        console.error('Failed to save planning session:', e);
    }

    return session;
};

/**
 * Get saved planning progress from localStorage
 */
export const getPlanningProgress = (): PlanningSession | null => {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.PLANNING_SESSION);
        if (!stored) return null;

        const session: PlanningSession = JSON.parse(stored);

        // Check if session is expired
        if (isSessionExpired(session)) {
            clearPlanningProgress();
            return null;
        }

        // Don't return completed sessions
        if (session.isCompleted) {
            return null;
        }

        return session;
    } catch (e) {
        console.error('Failed to load planning session:', e);
        return null;
    }
};

/**
 * Check if the user has an active planning session that hasn't been completed
 */
export const hasActiveSession = (): boolean => {
    return getPlanningProgress() !== null;
};

/**
 * Mark planning session as completed and clear it
 */
export const completePlanningSession = (): void => {
    const session = getPlanningProgress();
    if (session) {
        session.isCompleted = true;
        session.lastUpdatedAt = new Date().toISOString();
        try {
            localStorage.setItem(STORAGE_KEYS.PLANNING_SESSION, JSON.stringify(session));
        } catch (e) {
            console.error('Failed to complete planning session:', e);
        }
    }
};

/**
 * Clear planning progress from localStorage
 */
export const clearPlanningProgress = (): void => {
    try {
        localStorage.removeItem(STORAGE_KEYS.PLANNING_SESSION);
    } catch (e) {
        console.error('Failed to clear planning session:', e);
    }
};

/**
 * Check if there's an active (incomplete) planning session
 */
export const hasActivePlanningSession = (): boolean => {
    const session = getPlanningProgress();
    return session !== null && !session.isCompleted && session.currentStep > 1;
};

/**
 * Convert planning session to OnboardingData format
 */
export const sessionToOnboardingData = (session: PlanningSession): Partial<OnboardingData> => {
    return {
        celebrationType: session.celebrationType,
        city: session.city,
        eventDate: session.eventDate,
        guestRange: session.guestRange,
        budgetRange: session.budgetRange,
    };
};

// ============================================
// BROWSING CONTEXT FUNCTIONS
// ============================================

/**
 * Save browsing context (filters, compare list, etc.)
 */
export const saveBrowsingContext = (data: Partial<BrowsingContext>): void => {
    const existing = getBrowsingContext();

    const context: BrowsingContext = {
        lastFilters: {},
        compareIds: [],
        timestamp: new Date().toISOString(),
        ...existing,
        ...data,
    };

    try {
        localStorage.setItem(STORAGE_KEYS.BROWSING_CONTEXT, JSON.stringify(context));
    } catch (e) {
        console.error('Failed to save browsing context:', e);
    }
};

/**
 * Get saved browsing context
 */
export const getBrowsingContext = (): BrowsingContext | null => {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.BROWSING_CONTEXT);
        if (!stored) return null;
        return JSON.parse(stored);
    } catch (e) {
        console.error('Failed to load browsing context:', e);
        return null;
    }
};

// ============================================
// RECENTLY VIEWED VENDORS
// ============================================

/**
 * Add a vendor to recently viewed list
 */
export const addRecentlyViewedVendor = (vendorId: string): void => {
    const recentlyViewed = getRecentlyViewedVendors();

    // Remove if already exists (to move to front)
    const filtered = recentlyViewed.filter(v => v.vendorId !== vendorId);

    // Add to front
    const updated: RecentlyViewedVendor[] = [
        { vendorId, viewedAt: new Date().toISOString() },
        ...filtered,
    ].slice(0, MAX_RECENTLY_VIEWED);

    try {
        localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(updated));
    } catch (e) {
        console.error('Failed to save recently viewed vendor:', e);
    }
};

/**
 * Get list of recently viewed vendors
 */
export const getRecentlyViewedVendors = (): RecentlyViewedVendor[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED);
        if (!stored) return [];
        return JSON.parse(stored);
    } catch (e) {
        console.error('Failed to load recently viewed vendors:', e);
        return [];
    }
};

/**
 * Get recently viewed vendor IDs only
 */
export const getRecentlyViewedVendorIds = (): string[] => {
    return getRecentlyViewedVendors().map(v => v.vendorId);
};

/**
 * Clear recently viewed history
 */
export const clearRecentlyViewed = (): void => {
    try {
        localStorage.removeItem(STORAGE_KEYS.RECENTLY_VIEWED);
    } catch (e) {
        console.error('Failed to clear recently viewed:', e);
    }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Clear all session data (for logout or fresh start)
 */
export const clearAllSessionData = (): void => {
    clearPlanningProgress();
    clearRecentlyViewed();
    try {
        localStorage.removeItem(STORAGE_KEYS.BROWSING_CONTEXT);
    } catch (e) {
        console.error('Failed to clear all session data:', e);
    }
};

/**
 * Get a summary of planning progress for display
 */
export const getPlanningProgressSummary = (session: PlanningSession): {
    progressPercent: number;
    stepLabel: string;
    celebrationLabel: string;
} => {
    const progressPercent = Math.round((session.currentStep / session.totalSteps) * 100);
    const stepLabel = `Step ${session.currentStep} of ${session.totalSteps}`;

    const celebrationLabels: Record<CelebrationType, string> = {
        [CelebrationType.Birthday]: 'Birthday Party',
        [CelebrationType.Wedding]: 'Wedding',
        [CelebrationType.Anniversary]: 'Anniversary',
        [CelebrationType.BabyShower]: 'Baby Shower',
        [CelebrationType.Graduation]: 'Graduation',
        [CelebrationType.Engagement]: 'Engagement',
        [CelebrationType.Housewarming]: 'Housewarming',
        [CelebrationType.CorporateFarewell]: 'Corporate Event',
        [CelebrationType.Other]: 'Celebration',
    };

    const celebrationLabel = session.celebrationType
        ? celebrationLabels[session.celebrationType]
        : 'Your Event';

    return { progressPercent, stepLabel, celebrationLabel };
};
