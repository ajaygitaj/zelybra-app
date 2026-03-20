import React, { createContext, useContext, useState, ReactNode } from 'react';

export type EventType = 'Wedding' | 'Birthday' | 'Engagement' | 'Corporate' | 'Party' | null;

export interface IntentState {
  eventType: EventType;
  needs: string[];
  budget: string | null;
  city: string | null;
}

interface ServicesIntentContextType {
  intent: IntentState;
  setEventType: (type: EventType) => void;
  toggleNeed: (need: string) => void;
  setBudget: (budget: string | null) => void;
  setCity: (city: string | null) => void;
  resetIntent: () => void;
  isComplete: boolean; // True if eventType, at least one need, and city are filled
}

const defaultState: IntentState = {
  eventType: null,
  needs: [],
  budget: null,
  city: null, // Ideally auto-filled from global context
};

const ServicesIntentContext = createContext<ServicesIntentContextType | undefined>(undefined);

export const ServicesIntentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [intent, setIntent] = useState<IntentState>(defaultState);

  const setEventType = (type: EventType) => setIntent(prev => ({ ...prev, eventType: type, needs: [] })); // Reset needs when event changes
  
  const toggleNeed = (need: string) => {
    setIntent(prev => {
      const exists = prev.needs.includes(need);
      return {
        ...prev,
        needs: exists ? prev.needs.filter(n => n !== need) : [...prev.needs, need]
      };
    });
  };

  const setBudget = (budget: string | null) => setIntent(prev => ({ ...prev, budget }));
  const setCity = (city: string | null) => setIntent(prev => ({ ...prev, city }));
  
  const resetIntent = () => setIntent(defaultState);

  const isComplete = !!(intent.eventType && intent.needs.length > 0 && intent.city);

  return (
    <ServicesIntentContext.Provider value={{
      intent, setEventType, toggleNeed, setBudget, setCity, resetIntent, isComplete
    }}>
      {children}
    </ServicesIntentContext.Provider>
  );
};

export const useServicesIntent = () => {
  const context = useContext(ServicesIntentContext);
  if (context === undefined) {
    throw new Error('useServicesIntent must be used within a ServicesIntentProvider');
  }
  return context;
};
