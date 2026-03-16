'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CelebrationType, CELEBRATION_LABELS } from '../types';

// Planning intent data structure
export interface PlanningIntent {
    celebrationType?: CelebrationType;
    city?: string;
    guestRange?: string;
    isActive: boolean;
    createdAt?: string;
}

// Context interface
interface PlanningContextType {
    planningIntent: PlanningIntent;
    setPlanningIntent: (intent: Partial<PlanningIntent>) => void;
    clearPlanningIntent: () => void;
    getFormattedSummary: () => string | null;
}

// Default values
const defaultIntent: PlanningIntent = {
    isActive: false,
};

// Create context
const PlanningContext = createContext<PlanningContextType | undefined>(undefined);

// Storage key
const STORAGE_KEY = 'zelybra_planning_intent';

// Provider component
export const PlanningProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [planningIntent, setPlanningIntentState] = useState<PlanningIntent>(() => {
        if (typeof window === 'undefined') return defaultIntent;
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch {
                return defaultIntent;
            }
        }
        return defaultIntent;
    });

    // Persist to localStorage whenever intent changes
    useEffect(() => {
        if (planningIntent.isActive) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(planningIntent));
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    }, [planningIntent]);

    // Set or update planning intent
    const setPlanningIntent = (intent: Partial<PlanningIntent>) => {
        setPlanningIntentState(prev => ({
            ...prev,
            ...intent,
            isActive: true,
            createdAt: prev.createdAt || new Date().toISOString(),
        }));
    };

    // Clear planning intent
    const clearPlanningIntent = () => {
        setPlanningIntentState(defaultIntent);
        localStorage.removeItem(STORAGE_KEY);
    };

    // Get human-readable summary
    const getFormattedSummary = (): string | null => {
        if (!planningIntent.isActive) return null;

        const parts: string[] = [];

        if (planningIntent.celebrationType) {
            parts.push(CELEBRATION_LABELS[planningIntent.celebrationType] || planningIntent.celebrationType);
        }

        if (planningIntent.city) {
            parts.push(`in ${planningIntent.city}`);
        }

        if (planningIntent.guestRange) {
            parts.push(`for ${planningIntent.guestRange} guests`);
        }

        return parts.length > 0 ? parts.join(' ') : null;
    };

    return (
        <PlanningContext.Provider value={{
            planningIntent,
            setPlanningIntent,
            clearPlanningIntent,
            getFormattedSummary,
        }}>
            {children}
        </PlanningContext.Provider>
    );
};

// Custom hook for using context
export const usePlanningContext = (): PlanningContextType => {
    const context = useContext(PlanningContext);
    if (!context) {
        throw new Error('usePlanningContext must be used within a PlanningProvider');
    }
    return context;
};

export default PlanningContext;
