
import React, { useState, useEffect, useRef } from 'react';
import { OnboardingData, CelebrationType, GuestRange, BudgetRange, EventPreferences, CELEBRATION_LABELS } from '../types';
import { CELEBRATION_TYPES, GUEST_RANGES, BUDGET_RANGES, TOP_CITIES } from '../constants';
import {
  MapPin, Calendar, Users, IndianRupee,
  ArrowRight, ChevronLeft, Check, Zap,
  ShieldCheck, Search, Navigation,
  Sun, Moon, Palette, PartyPopper, Sparkles
} from 'lucide-react';
import { savePlanningProgress, completePlanningSession, getPlanningProgress } from '../services/sessionPersistence';

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
  initialCelebrationType?: CelebrationType;
  initialCity?: string;
  initialGuests?: string;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete, initialCelebrationType, initialCity, initialGuests }) => {
  // Load any saved session
  const savedSession = getPlanningProgress();

  // Calculate starting step based on pre-filled data or saved session
  const getStartingStep = () => {
    // If there's a saved session, resume from there
    if (savedSession && savedSession.currentStep > 1) {
      return savedSession.currentStep;
    }
    if (initialCelebrationType && initialCity && initialGuests) return 4; // Skip to budget
    if (initialCelebrationType && initialCity) return 3; // Skip to guests
    if (initialCelebrationType) return 2; // Skip to city
    return 1;
  };

  const [step, setStep] = useState(getStartingStep());
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Initialize data from saved session or props
  const [data, setData] = useState<OnboardingData>(() => {
    // If there's a saved session, use its data
    if (savedSession) {
      return {
        celebrationType: savedSession.celebrationType || initialCelebrationType || ('' as CelebrationType),
        city: savedSession.city || initialCity || 'Mumbai',
        eventDate: savedSession.eventDate || '',
        guestRange: savedSession.guestRange || (initialGuests as any) || '50-100',
        budgetRange: savedSession.budgetRange || '₹25K-50K',
        preferences: {}
      };
    }
    // Otherwise use props
    return {
      celebrationType: initialCelebrationType || ('' as CelebrationType),
      city: initialCity || 'Mumbai',
      eventDate: '',
      guestRange: (initialGuests as any) || '50-100',
      budgetRange: '₹25K-50K',
      preferences: {}
    };
  });

  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadingSteps = [
    "Finding vendors in your city...",
    "Matching your celebration style...",
    "Calculating budget options...",
    "Preparing personalized packages..."
  ];

  useEffect(() => {
    if (isGenerating) {
      const interval = setInterval(() => {
        setLoadingStep(prev => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, 700);
      const timeout = setTimeout(() => {
        // Complete the session when onboarding finishes
        completePlanningSession();
        onComplete(data);
      }, 3000);
      return () => { clearInterval(interval); clearTimeout(timeout); };
    }
  }, [isGenerating]);

  // Auto-save progress whenever step or data changes
  useEffect(() => {
    if (step > 1 || data.celebrationType) {
      savePlanningProgress({
        currentStep: step,
        totalSteps: 5,
        celebrationType: data.celebrationType || undefined,
        city: data.city,
        eventDate: data.eventDate,
        guestRange: data.guestRange,
        budgetRange: data.budgetRange,
      });
    }
  }, [step, data]);

  const filteredCities = TOP_CITIES.filter(c =>
    c.value.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 10);

  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(() => {
        setData({ ...data, city: 'Mumbai' });
        setSearchQuery('Mumbai');
      });
    }
  };

  const totalSteps = 5;

  // Validation logic for each step
  const isStepValid = () => {
    switch (step) {
      case 1:
        return !!data.celebrationType; // Must select a celebration type
      case 2:
        return !!data.city && !!data.eventDate; // Must select city and date
      case 3:
        return !!data.guestRange; // Must select guest range
      case 4:
        return !!data.budgetRange; // Must select budget
      case 5:
        return true; // Preferences are optional
      default:
        return true;
    }
  };

  const next = () => {
    if (!isStepValid()) return; // Prevent navigation if invalid
    if (step < totalSteps) setStep(step + 1);
    else setIsGenerating(true);
  };
  const prev = () => step > 1 && setStep(step - 1);

  // Step metadata for guided experience
  const stepMeta = [
    {
      question: "What are you celebrating?",
      helper: "Choose one. You can change this later.",
      label: "Celebration"
    },
    {
      question: "Where is your celebration?",
      helper: "We'll find the best vendors near you.",
      label: "Location"
    },
    {
      question: "About how many people?",
      helper: "This helps us size recommendations.",
      label: "Guests"
    },
    {
      question: "What feels comfortable?",
      helper: "You'll see options across all ranges.",
      label: "Budget"
    },
    {
      question: "Anything we should know?",
      helper: "Totally optional—skip if unsure.",
      label: "Preferences"
    }
  ];

  const currentStep = stepMeta[step - 1];
  const timeIndicator = step === totalSteps
    ? "Almost done · Final step"
    : `Step ${step} of ${totalSteps} · ~30 seconds`;

  // Loading State
  if (isGenerating) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 bg-stone-50">
        <div className="w-full max-w-md text-center space-y-10">
          <div className="relative">
            <div className="w-20 h-20 bg-pink-600 rounded-3xl mx-auto flex items-center justify-center animate-bounce shadow-xl">
              <PartyPopper className="text-white" size={32} />
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-display font-bold text-stone-800">Finding Your Match</h2>
            <p className="text-stone-500 text-sm">{CELEBRATION_LABELS[data.celebrationType]} in {data.city}</p>
          </div>
          <div className="space-y-3 text-left bg-white p-6 rounded-2xl border border-stone-100">
            {loadingSteps.map((s, i) => (
              <div key={i} className={`flex items-center gap-3 transition-all duration-500 ${i <= loadingStep ? 'opacity-100' : 'opacity-30'}`}>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${i < loadingStep ? 'bg-emerald-500 text-white' : i === loadingStep ? 'bg-pink-100 text-pink-600' : 'bg-stone-100'}`}>
                  {i < loadingStep ? <Check size={10} /> : <Zap size={10} />}
                </div>
                <span className="text-xs font-medium text-stone-600">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-6 px-4 bg-stone-50">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-elevated border border-stone-100 overflow-hidden">
        <div className="flex flex-col lg:flex-row min-h-[520px]">

          {/* Left Panel - Pink Gradient Sidebar */}
          <div className="lg:w-[35%] bg-gradient-to-br from-pink-600 via-pink-500 to-pink-400 p-5 lg:p-7 text-white relative overflow-hidden">
            {/* Decorative sparkles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-10 right-8 w-2 h-2 bg-white/30 rounded-full animate-pulse"></div>
              <div className="absolute top-24 right-16 w-1.5 h-1.5 bg-white/20 rounded-full animate-pulse delay-300"></div>
              <div className="absolute bottom-32 right-12 w-1 h-1 bg-white/25 rounded-full animate-pulse delay-500"></div>
              <div className="absolute top-40 left-8 w-1.5 h-1.5 bg-white/20 rounded-full animate-pulse delay-700"></div>
            </div>
            <div className="relative z-10 h-full flex flex-col">
              {/* Time Indicator */}
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1.5 w-fit mb-5">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                <span className="text-[11px] font-medium text-white">{timeIndicator}</span>
              </div>

              {/* Supportive Headline */}
              <div className="mb-6">
                <p className="text-white/70 text-xs font-medium mb-2">Let's personalize your celebration</p>
                <h2 className="text-xl lg:text-2xl font-display font-semibold leading-snug text-white">
                  {currentStep.question}
                </h2>
              </div>

              {/* Progress List */}
              <div className="space-y-2.5 flex-grow">
                {stepMeta.map((s, i) => {
                  const isCompleted = i + 1 < step;
                  const isActive = i + 1 === step;
                  const isFuture = i + 1 > step;

                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-3 py-1.5 px-2 rounded-lg transition-all ${isActive ? 'bg-white/20 shadow-lg' : ''
                        }`}
                    >
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${isCompleted ? 'bg-white text-pink-600' :
                        isActive ? 'bg-white text-pink-600 shadow-lg' :
                          'bg-white/30 text-white'
                        }`}>
                        {isCompleted ? <Check size={10} /> : i + 1}
                      </div>
                      <span className={`text-sm ${isCompleted ? 'text-white font-medium' :
                        isActive ? 'text-white font-semibold' :
                          'text-white/60'
                        }`}>
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Trust Badge */}
              <div className="pt-4 mt-auto border-t border-white/20 hidden lg:block">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
                  <ShieldCheck size={14} />
                  <span>500+ Verified Vendors</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Form Content */}
          <div className="flex-grow p-5 lg:p-7 bg-stone-25 overflow-y-auto">
            <div className="h-full flex flex-col">

              {/* Step Header */}
              <div className="mb-5">
                <p className="text-stone-400 text-sm">{currentStep.helper}</p>
              </div>

              <div className="flex-grow">

                {/* Step 1: Celebration Type */}
                {step === 1 && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {CELEBRATION_TYPES.map((c, idx) => {
                      const isSelected = data.celebrationType === c.type;
                      const isPrimary = c.type === CelebrationType.Birthday || c.type === CelebrationType.Wedding;

                      return (
                        <button
                          key={c.type}
                          onClick={() => setData({ ...data, celebrationType: c.type })}
                          className={`relative p-4 rounded-xl text-left transition-all flex flex-col gap-2 ${isSelected
                            ? 'bg-pink-50 border-2 border-pink-500 shadow-sm'
                            : 'bg-white border border-stone-100 hover:border-stone-200 hover:bg-stone-50'
                            }`}
                        >
                          {/* Popular Badge */}
                          {isPrimary && idx === 0 && (
                            <span className="absolute -top-2 right-2 bg-amber-100 text-amber-700 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                              Most common
                            </span>
                          )}

                          <div className="flex items-center justify-between">
                            <span className="text-xl">{c.icon}</span>
                            {isSelected && (
                              <div className="w-5 h-5 bg-pink-500 rounded-full flex items-center justify-center">
                                <Check size={10} className="text-white" />
                              </div>
                            )}
                          </div>
                          <span className={`text-sm font-semibold ${isSelected ? 'text-pink-700' : 'text-stone-700'}`}>
                            {c.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Step 2: Location & Date */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div className="space-y-3" ref={searchRef}>
                      <div className="relative">
                        <div className="flex items-center gap-3 bg-white border border-stone-200 rounded-xl px-4 py-3 focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-100 transition-all">
                          <Search size={18} className="text-stone-400" />
                          <input
                            type="text"
                            placeholder="Search city..."
                            className="bg-transparent border-none outline-none text-stone-800 font-medium w-full placeholder:text-stone-400 text-sm"
                            value={searchQuery || data.city}
                            onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                            onFocus={() => setShowSuggestions(true)}
                          />
                          <button onClick={detectLocation} className="p-2 rounded-lg text-stone-400 hover:text-pink-600 hover:bg-pink-50 transition-all">
                            <Navigation size={14} />
                          </button>
                        </div>

                        {showSuggestions && searchQuery.length > 0 && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-stone-100 shadow-lg overflow-hidden z-20 max-h-48 overflow-y-auto">
                            {filteredCities.length > 0 ? filteredCities.map((city, idx) => (
                              <button
                                key={idx}
                                onClick={() => { setData({ ...data, city: city.value }); setSearchQuery(city.value); setShowSuggestions(false); }}
                                className="w-full px-4 py-3 text-left hover:bg-stone-50 flex items-center gap-3"
                              >
                                <MapPin size={12} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">{city.value}</span>
                              </button>
                            )) : (
                              <div className="px-4 py-3 text-stone-400 text-sm">No cities found</div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {['Mumbai', 'Delhi NCR', 'Bangalore', 'Hyderabad', 'Jaipur'].map(city => (
                          <button
                            key={city}
                            onClick={() => { setData({ ...data, city }); setSearchQuery(city); }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${data.city === city
                              ? 'bg-pink-600 text-white'
                              : 'bg-white text-stone-500 border border-stone-200 hover:border-stone-300'
                              }`}
                          >
                            {city}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-stone-500">Event Date <span className="text-pink-500">*</span></label>
                      <div className="relative">
                        <Calendar size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                          type="date"
                          className={`w-full bg-white border rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all ${!data.eventDate ? 'border-stone-200' : 'border-emerald-400'}`}
                          value={data.eventDate}
                          min={new Date().toISOString().split('T')[0]}
                          onChange={(e) => setData({ ...data, eventDate: e.target.value })}
                        />
                      </div>
                      {!data.eventDate && (
                        <p className="text-xs text-pink-500 flex items-center gap-1">
                          <span>Please select a date to continue</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Guest Count */}
                {step === 3 && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {GUEST_RANGES.map((g, idx) => {
                      const isSelected = data.guestRange === g.value;
                      const isPopular = g.value === '50-100';

                      return (
                        <button
                          key={g.value}
                          onClick={() => setData({ ...data, guestRange: g.value })}
                          className={`relative p-4 rounded-xl text-center transition-all ${isSelected
                            ? 'bg-pink-50 border-2 border-pink-500 shadow-sm'
                            : 'bg-white border border-stone-100 hover:border-stone-200 hover:bg-stone-50'
                            }`}
                        >
                          {isPopular && (
                            <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-amber-100 text-amber-700 text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap">
                              Most popular
                            </span>
                          )}

                          <span className="text-2xl mb-1 block">{g.icon}</span>
                          <div className={`text-lg font-bold ${isSelected ? 'text-pink-600' : 'text-stone-800'}`}>
                            {g.value}
                          </div>
                          <div className="text-xs text-stone-400">guests</div>

                          {isSelected && (
                            <div className="absolute top-2 right-2 w-5 h-5 bg-pink-500 rounded-full flex items-center justify-center">
                              <Check size={10} className="text-white" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Step 4: Budget */}
                {step === 4 && (
                  <div className="space-y-2.5">
                    {BUDGET_RANGES.map((b, idx) => {
                      const isSelected = data.budgetRange === b.value;
                      const isPopular = b.value === '₹50K-1L' || b.value === '₹1L-2L';

                      return (
                        <button
                          key={b.value}
                          onClick={() => setData({ ...data, budgetRange: b.value as BudgetRange })}
                          className={`relative w-full p-3.5 text-left rounded-xl transition-all flex items-center justify-between ${isSelected
                            ? 'bg-pink-50 border-2 border-pink-500 shadow-sm'
                            : 'bg-white border border-stone-100 hover:border-stone-200 hover:bg-stone-50'
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${isSelected ? 'bg-pink-100 text-pink-600' : 'bg-stone-100 text-stone-400'}`}>
                              <IndianRupee size={16} />
                            </div>
                            <div>
                              <span className={`font-semibold text-sm ${isSelected ? 'text-pink-700' : 'text-stone-700'}`}>
                                {b.label}
                              </span>
                              {isPopular && idx === 2 && (
                                <span className="ml-2 bg-amber-100 text-amber-700 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                                  Most couples
                                </span>
                              )}
                            </div>
                          </div>
                          {isSelected && (
                            <div className="w-5 h-5 bg-pink-500 rounded-full flex items-center justify-center">
                              <Check size={10} className="text-white" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Step 5: Preferences */}
                {step === 5 && (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-stone-500">Venue Type</label>
                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          { value: 'indoor', label: 'Indoor', icon: <Moon size={16} /> },
                          { value: 'outdoor', label: 'Outdoor', icon: <Sun size={16} /> },
                          { value: 'both', label: 'Both', icon: <Palette size={16} /> }
                        ].map(v => {
                          const isSelected = data.preferences?.venue === v.value;

                          return (
                            <button
                              key={v.value}
                              onClick={() => setData({ ...data, preferences: { ...data.preferences, venue: v.value as any } })}
                              className={`relative p-3.5 rounded-xl flex flex-col items-center gap-2 transition-all ${isSelected
                                ? 'bg-pink-50 border-2 border-pink-500'
                                : 'bg-white border border-stone-100 hover:border-stone-200 hover:bg-stone-50'
                                }`}
                            >
                              <span className={isSelected ? 'text-pink-600' : 'text-stone-400'}>{v.icon}</span>
                              <span className={`text-xs font-medium ${isSelected ? 'text-pink-700' : 'text-stone-600'}`}>
                                {v.label}
                              </span>
                              {isSelected && (
                                <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-pink-500 rounded-full flex items-center justify-center">
                                  <Check size={8} className="text-white" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-stone-500">Special Notes</label>
                      <textarea
                        className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all resize-none h-20"
                        placeholder="E.g. Tropical theme, surprise party..."
                        value={data.preferences?.notes || ''}
                        onChange={(e) => setData({ ...data, preferences: { ...data.preferences, notes: e.target.value } })}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    onClick={prev}
                    className={`flex items-center gap-2 text-sm font-medium text-stone-400 hover:text-stone-600 transition-all ${step === 1 ? 'opacity-0 pointer-events-none' : ''}`}
                  >
                    <ChevronLeft size={16} /> Back
                  </button>
                  <button
                    onClick={next}
                    disabled={!isStepValid()}
                    className={`flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-sm transition-all duration-300 shadow-lg ${isStepValid()
                      ? 'bg-pink-600 text-white hover:bg-pink-700 cursor-pointer'
                      : 'bg-pink-100 text-pink-300 cursor-not-allowed'
                      }`}
                  >
                    {step === totalSteps ? 'See My Options' : 'Continue'}
                    <ArrowRight size={16} />
                  </button>
                </div>

                {/* Reassurance Line */}
                <p className="text-center text-stone-400 text-xs">
                  You can change this later
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingFlow;
