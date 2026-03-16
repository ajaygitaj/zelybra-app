
/**
 * Zelybra Intelligence Service
 * 
 * Light-weight rule-based matching and analytics tracking
 * Uses localStorage for persistence (will be replaced by backend)
 */

import { Vendor, CelebrationType, GuestRange, BudgetRange } from '../types';

// ============================================
// ANALYTICS TRACKING
// ============================================

export interface UserInteraction {
    vendorId: string;
    type: 'view' | 'shortlist' | 'compare' | 'message' | 'book';
    timestamp: number;
    metadata?: Record<string, unknown>;
}

export interface UserPreferences {
    celebrationTypes: CelebrationType[];
    cities: string[];
    categories: string[];
    guestRanges: GuestRange[];
    budgetRanges: BudgetRange[];
}

const STORAGE_KEYS = {
    INTERACTIONS: 'zelybra_interactions',
    PREFERENCES: 'zelybra_preferences',
    SESSION_START: 'zelybra_session_start'
};

export const trackInteraction = (interaction: Omit<UserInteraction, 'timestamp'>): void => {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.INTERACTIONS);
        const interactions: UserInteraction[] = stored ? JSON.parse(stored) : [];

        interactions.push({
            ...interaction,
            timestamp: Date.now()
        });

        // Keep only last 500 interactions
        const trimmed = interactions.slice(-500);
        localStorage.setItem(STORAGE_KEYS.INTERACTIONS, JSON.stringify(trimmed));
    } catch (e) {
        console.error('Failed to track interaction:', e);
    }
};

export const getInteractions = (): UserInteraction[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.INTERACTIONS);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
};

export const getVendorInteractionCount = (vendorId: string, type?: UserInteraction['type']): number => {
    const interactions = getInteractions();
    return interactions.filter(
        i => i.vendorId === vendorId && (!type || i.type === type)
    ).length;
};

// ============================================
// PREFERENCE LEARNING
// ============================================

export const updatePreferences = (partial: Partial<UserPreferences>): void => {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
        const prefs: UserPreferences = stored ? JSON.parse(stored) : {
            celebrationTypes: [],
            cities: [],
            categories: [],
            guestRanges: [],
            budgetRanges: []
        };

        // Merge without duplicates
        if (partial.celebrationTypes) {
            prefs.celebrationTypes = [...new Set([...prefs.celebrationTypes, ...partial.celebrationTypes])];
        }
        if (partial.cities) {
            prefs.cities = [...new Set([...prefs.cities, ...partial.cities])];
        }
        if (partial.categories) {
            prefs.categories = [...new Set([...prefs.categories, ...partial.categories])];
        }
        if (partial.guestRanges) {
            prefs.guestRanges = [...new Set([...prefs.guestRanges, ...partial.guestRanges])];
        }
        if (partial.budgetRanges) {
            prefs.budgetRanges = [...new Set([...prefs.budgetRanges, ...partial.budgetRanges])];
        }

        localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
    } catch (e) {
        console.error('Failed to update preferences:', e);
    }
};

export const getPreferences = (): UserPreferences | null => {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
};

// ============================================
// RULE-BASED MATCHING
// ============================================

export interface MatchScore {
    total: number;
    breakdown: MatchBreakdown[];
}

export interface MatchBreakdown {
    factor: string;
    score: number;
    maxScore: number;
    reason: string;
}

export interface MatchCriteria {
    celebrationType?: CelebrationType;
    city?: string;
    guestRange?: GuestRange;
    budgetRange?: BudgetRange;
}

const GUEST_RANGE_VALUES: Record<GuestRange, { min: number; max: number }> = {
    '< 50': { min: 0, max: 50 },
    '50-100': { min: 50, max: 100 },
    '100-200': { min: 100, max: 200 },
    '200-300': { min: 200, max: 300 },
    '300+': { min: 300, max: 9999 }
};

const BUDGET_RANGE_VALUES: Record<BudgetRange, { min: number; max: number }> = {
    '₹10K-25K': { min: 10000, max: 25000 },
    '₹25K-50K': { min: 25000, max: 50000 },
    '₹50K-1L': { min: 50000, max: 100000 },
    '₹1L-3L': { min: 100000, max: 300000 },
    '₹3L+': { min: 300000, max: 99999999 }
};

export const calculateMatchScore = (vendor: Vendor, criteria: MatchCriteria): MatchScore => {
    const breakdown: MatchBreakdown[] = [];

    // 1. Celebration Type Match (30 points)
    if (criteria.celebrationType && vendor.celebrationTypes) {
        const matches = vendor.celebrationTypes.includes(criteria.celebrationType);
        breakdown.push({
            factor: 'Event Type',
            score: matches ? 30 : 0,
            maxScore: 30,
            reason: matches
                ? `Specializes in ${criteria.celebrationType} events`
                : 'Does not specialize in this event type'
        });
    }

    // 2. City Match (20 points)
    if (criteria.city) {
        const matches = vendor.city.toLowerCase() === criteria.city.toLowerCase();
        breakdown.push({
            factor: 'Location',
            score: matches ? 20 : 5,
            maxScore: 20,
            reason: matches
                ? `Located in ${criteria.city}`
                : `Based in ${vendor.city}`
        });
    }

    // 3. Rating Quality (20 points)
    const ratingScore = Math.round((vendor.rating / 5) * 20);
    breakdown.push({
        factor: 'Rating',
        score: ratingScore,
        maxScore: 20,
        reason: `${vendor.rating}/5 stars from ${vendor.reviewsCount} reviews`
    });

    // 4. Trust Tier (15 points)
    const trustScores: Record<string, number> = {
        'Curated': 15,
        'Verified': 10,
        'Community': 5
    };
    breakdown.push({
        factor: 'Trust Level',
        score: trustScores[vendor.trustTier] || 0,
        maxScore: 15,
        reason: `${vendor.trustTier} vendor status`
    });

    // 5. Response Time (10 points)
    const responseScore = vendor.responseSLA
        ? vendor.responseSLA <= 2 ? 10 : vendor.responseSLA <= 4 ? 7 : 4
        : 5;
    breakdown.push({
        factor: 'Response Speed',
        score: responseScore,
        maxScore: 10,
        reason: vendor.responseTime || 'Average response time'
    });

    // 6. Completed Bookings (5 points)
    const bookingsScore = vendor.completedBookings
        ? vendor.completedBookings >= 100 ? 5 : vendor.completedBookings >= 50 ? 4 : 3
        : 2;
    breakdown.push({
        factor: 'Experience',
        score: bookingsScore,
        maxScore: 5,
        reason: `${vendor.completedBookings || 0} completed bookings`
    });

    const total = breakdown.reduce((sum, b) => sum + b.score, 0);

    return { total, breakdown };
};

// ============================================
// VENDOR RANKING
// ============================================

export const rankVendors = (vendors: Vendor[], criteria: MatchCriteria): Array<Omit<Vendor, 'matchScore'> & { matchScore: MatchScore }> => {
    const scored = vendors.map(vendor => ({
        ...vendor,
        matchScore: calculateMatchScore(vendor, criteria)
    }));

    // Sort by total score descending
    return scored.sort((a, b) => b.matchScore.total - a.matchScore.total);
};

// ============================================
// PERSONALIZATION
// ============================================

export const getRecommendedVendors = (
    vendors: Vendor[],
    limit = 5
): Vendor[] => {
    const prefs = getPreferences();
    const interactions = getInteractions();

    if (!prefs && interactions.length === 0) {
        // No personalization data, return top-rated
        return [...vendors]
            .sort((a, b) => b.rating - a.rating)
            .slice(0, limit);
    }

    // Score vendors based on user preferences and interactions
    const scored = vendors.map(vendor => {
        let score = 0;

        // Boost for matching preferences
        if (prefs) {
            if (prefs.cities.includes(vendor.city)) score += 20;
            if (prefs.categories.includes(vendor.category)) score += 15;
            if (vendor.celebrationTypes?.some(ct => prefs.celebrationTypes.includes(ct))) {
                score += 25;
            }
        }

        // Boost for prior interactions
        const viewCount = getVendorInteractionCount(vendor.id, 'view');
        const shortlistCount = getVendorInteractionCount(vendor.id, 'shortlist');
        score += viewCount * 2;
        score += shortlistCount * 5;

        // Base score from rating
        score += vendor.rating * 5;

        return { vendor, score };
    });

    return scored
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(s => s.vendor);
};

export default {
    trackInteraction,
    getInteractions,
    getVendorInteractionCount,
    updatePreferences,
    getPreferences,
    calculateMatchScore,
    rankVendors,
    getRecommendedVendors
};
