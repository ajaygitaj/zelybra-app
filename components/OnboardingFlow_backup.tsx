import React, { useState, useEffect, useRef } from 'react';
import { OnboardingData, CelebrationType, GuestRange, BudgetRange, CELEBRATION_LABELS } from '../types';
import { CELEBRATION_TYPES, GUEST_RANGES, BUDGET_RANGES, TOP_CITIES } from '../constants';
import {
  MapPin, Calendar, Users, IndianRupee,
  ArrowRight, ChevronLeft, Sparkles, Loader2, Search, Navigation
} from 'lucide-react';
import { savePlanningProgress, getPlanningProgress } from '../services/sessionPersistence';

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
  initialCelebrationType?: CelebrationType;
  initialCity?: string;
  initialGuests?: string;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete, initialCelebrationType, initialCity, initialGuests }) => {
  const savedSession = getPlanningProgress();

  const getStartingStep = () => {
    if (savedSession && savedSession.currentStep > 1) return savedSession.currentStep;
    if (initialCelebrationType && initialCity && initialGuests) return 4;
    if (initialCelebrationType && initialCity) return 3;
    if (initialCelebrationType) return 2;
    return 1;
  };

  const [step, setStep] = useState(getStartingStep());
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [data, setData] = useState<OnboardingData>(() => {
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

  const totalSteps = 4;

  const loadingSteps = [
    "Analyzing your celebration style...",
    "Curating top-rated vendors in your city...",
    "Structuring your perfect timeline...",
    "Building your personalized dashboard..."
  ];

  useEffect(() => {
    if (isGenerating) {
      const interval = setInterval(() => {
        setLoadingStep(prev => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, 700);
      const timeout = setTimeout(() => {
        onComplete(data);
      }, 3500);
      return () => { clearInterval(interval); clearTimeout(timeout); };
    }
  }, [isGenerating]);

  useEffect(() => {
    if (step > 1 || data.celebrationType) {
      savePlanningProgress({
        currentStep: step,
        totalSteps,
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
        setData({ ...data, city: 'Mumbai' }); // Mock
        setSearchQuery('Mumbai');
      });
    }
  };

  const isStepValid = () => {
    switch (step) {
      case 1: return !!data.celebrationType;
      case 2: return !!data.city && !!data.eventDate;
      case 3: return !!data.guestRange;
      case 4: return !!data.budgetRange;
      default: return true;
    }
  };

  const next = () => {
    if (!isStepValid()) return;
    if (step < totalSteps) setStep(step + 1);
    else setIsGenerating(true);
  };
  const prev = () => step > 1 && setStep(step - 1);

  const stepMeta = [
    { question: "What are we celebrating?", subtext: "Let's start by defining the occasion." },
    { question: "Where & when is the magic happening?", subtext: "We'll find the best available vendors near you." },
    { question: "How many people are joining?", subtext: "This helps us size venues and catering correctly." },
    { question: "What's your comfortable budget?", subtext: "We'll show beautiful options across all ranges." }
  ];

  const currentStep = stepMeta[step - 1];

  // Dynamic Evolving Sentence
  const renderDynamicSentence = () => {
    if (step === 1 && !data.celebrationType) return <span className="text-stone-400">Let's craft your perfect celebration...</span>;
    return (
      <span className="text-stone-500 font-medium text-sm md:text-base">
        Planning a <span className="text-pink-600 font-bold bg-pink-50 px-2 py-0.5 rounded-md">{data.celebrationType ? CELEBRATION_LABELS[data.celebrationType] : 'celebration'}</span>
        {(step > 1 || (data.city && data.eventDate)) && (
          <>
            {' '}in <span className="text-stone-900 font-bold border-b-2 border-stone-200">{data.city || 'your city'}</span>
            {' '}around <span className="text-stone-900 font-bold border-b-2 border-stone-200">{data.eventDate ? new Date(data.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'this date'}</span>
          </>
        )}
        {(step > 2 || (data.guestRange && step > 2)) && (
          <>
            {' '}for <span className="text-stone-900 font-bold border-b-2 border-stone-200">{data.guestRange} guests</span>
          </>
        )}
        {(step > 3 || (data.budgetRange && step > 3)) && (
          <>
            {' '}with a budget of <span className="text-stone-900 font-bold border-b-2 border-stone-200">{data.budgetRange}</span>
          </>
        )}
        .
      </span>
    );
  };

  if (isGenerating) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6 bg-stone-50 overflow-hidden relative">
        {/* Festive Background Elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-pink-300/30 rounded-full blur-[100px] animate-pulse"></div>
          <div className="absolute bottom-[20%] right-[20%] w-80 h-80 bg-rose-300/30 rounded-full blur-[100px] animate-pulse delay-1000"></div>
          <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-yellow-100/40 rounded-full blur-[120px] animate-pulse delay-500"></div>
        </div>

        <div className="relative z-10 w-full max-w-sm bg-white/90 backdrop-blur-2xl rounded-3xl p-10 text-center shadow-2xl border border-white/60">
          <div className="relative mb-6 w-24 h-24 mx-auto">
            <div className="absolute inset-0 bg-pink-100 rounded-full animate-ping opacity-50"></div>
            <div className="relative bg-gradient-to-tr from-pink-100 to-rose-50 rounded-full w-full h-full flex items-center justify-center shadow-inner border border-white">
              <Sparkles className="text-pink-500 animate-pulse" size={36} strokeWidth={1.5} />
            </div>
            <Loader2 className="absolute -inset-4 w-32 h-32 text-pink-300 animate-spin opacity-40" strokeWidth={1} />
          </div>

          <h2 className="text-2xl font-bold text-stone-900 mb-2 font-serif italic tracking-normal">Crafting Magic...</h2>
          
          <div className="h-16 flex flex-col items-center justify-center relative overflow-hidden">
             {loadingSteps.map((s, i) => (
                <div 
                  key={i} 
                  className={`absolute w-full text-center transition-all duration-700 transform ${i === loadingStep ? 'translate-y-0 opacity-100' : i < loadingStep ? '-translate-y-6 opacity-0' : 'translate-y-6 opacity-0'}`}
                >
                  <span className="text-stone-500 font-medium text-sm">{s}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center py-4 px-4 bg-stone-50 overflow-hidden relative">
      
      {/* Festive Background Elements - 'Celebration Mood' */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Large soft color blobs */}
        <div className="absolute -top-[10%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-pink-200/40 blur-[120px] mix-blend-multiply"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[40vw] h-[40vw] rounded-full bg-peach-200/40 blur-[100px] mix-blend-multiply"></div>
        <div className="absolute top-[30%] left-[60%] w-[30vw] h-[30vw] rounded-full bg-rose-100/50 blur-[100px] mix-blend-multiply"></div>
        
        {/* Floating Sparkles */}
        <Sparkles className="absolute top-[20%] left-[20%] text-pink-300 w-6 h-6 animate-pulse" />
        <Sparkles className="absolute bottom-[30%] right-[25%] text-rose-300 w-8 h-8 animate-pulse delay-700" />
        <Sparkles className="absolute top-[40%] right-[15%] text-yellow-300 w-5 h-5 animate-pulse delay-300" />
        <Sparkles className="absolute bottom-[15%] left-[30%] text-pink-200 w-6 h-6 animate-pulse delay-1000" />
      </div>

      <div className="w-full max-w-4xl bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/60 relative z-10 flex flex-col">
        
        {/* Header & Evolving Sentence */}
        <div className="pt-6 px-8 pb-4 text-center border-b border-stone-100/50">
          <div className="flex justify-center gap-1.5 mb-4">
            {[...Array(totalSteps)].map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i + 1 === step ? 'w-8 bg-pink-500 shadow-sm shadow-pink-200' : i + 1 < step ? 'w-2 bg-stone-300' : 'w-2 bg-stone-200'}`} />
            ))}
          </div>
          <div className="min-h-[24px] flex items-center justify-center transition-all duration-500">
            {renderDynamicSentence()}
          </div>
        </div>

        {/* Dynamic Form Content */}
        <div className="px-8 py-6 flex-grow flex flex-col justify-center">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-stone-900 tracking-tight mb-1 font-serif italic pr-[2px]">{currentStep.question}</h1>
            <p className="text-stone-500 text-sm">{currentStep.subtext}</p>
          </div>

          <div className="w-full">
            {/* Step 1: Occasion - Highly compact 4-col grid */}
            {step === 1 && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {CELEBRATION_TYPES.map((c) => {
                  const isSelected = data.celebrationType === c.type;
                  return (
                    <button
                      key={c.type}
                      onClick={() => setData({ ...data, celebrationType: c.type })}
                      className={`group p-4 rounded-2xl flex flex-col items-center justify-center text-center transition-all duration-300 border-2 ${isSelected
                        ? 'border-pink-500 bg-pink-50/50 shadow-md shadow-pink-100/50 scale-[1.02]'
                        : 'border-transparent bg-stone-50 hover:bg-white hover:border-pink-200 hover:shadow-sm'
                        }`}
                    >
                      <div className={`text-3xl mb-2 transition-transform duration-500 group-hover:scale-110 ${isSelected ? 'animate-bounce-slight' : ''}`}>
                        {c.icon}
                      </div>
                      <span className={`text-sm font-bold ${isSelected ? 'text-pink-900' : 'text-stone-700'}`}>{c.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Step 2: Location & Date - Side by side layout for extreme compactness */}
            {step === 2 && (
              <div className="flex flex-col md:flex-row gap-6 max-w-3xl mx-auto w-full">
                {/* City */}
                <div className="flex-1 space-y-2" ref={searchRef}>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400 ml-1">City</label>
                  <div className="relative">
                    <div className={`flex items-center gap-2 bg-white border-2 rounded-xl px-4 py-3 transition-all shadow-sm ${searchQuery ? 'border-pink-400 ring-4 ring-pink-50' : 'border-stone-100 hover:border-stone-200'}`}>
                      <MapPin size={18} className={searchQuery ? 'text-pink-500' : 'text-stone-400'} />
                      <input
                        type="text"
                        placeholder="Where?"
                        className="bg-transparent border-none outline-none text-stone-900 font-bold text-base w-full placeholder:text-stone-300 placeholder:font-medium"
                        value={searchQuery || data.city}
                        onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                        onFocus={() => setShowSuggestions(true)}
                      />
                      <button onClick={detectLocation} className="text-stone-400 hover:text-pink-600 transition-colors" title="Use my location">
                        <Navigation size={16} />
                      </button>
                    </div>

                    {showSuggestions && searchQuery.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-stone-100 shadow-xl overflow-hidden z-20 max-h-40 overflow-y-auto">
                        {filteredCities.length > 0 ? filteredCities.map((city, idx) => (
                          <button
                            key={idx}
                            onClick={() => { setData({ ...data, city: city.value }); setSearchQuery(city.value); setShowSuggestions(false); }}
                            className="w-full px-4 py-3 text-left hover:bg-stone-50 flex items-center gap-2 transition-colors border-b border-stone-50 last:border-0"
                          >
                            <span className="text-sm font-bold text-stone-700">{city.value}</span>
                          </button>
                        )) : (
                          <div className="px-4 py-3 text-stone-400 text-xs font-medium">No cities found</div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Quick Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['Mumbai', 'Delhi NCR', 'Bangalore', 'Hyderabad'].map(city => (
                      <button
                        key={city}
                        onClick={() => { setData({ ...data, city }); setSearchQuery(city); }}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${data.city === city
                          ? 'bg-pink-100 text-pink-700 border border-pink-200'
                          : 'bg-stone-50 text-stone-500 hover:bg-stone-100 border border-transparent'
                          }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date */}
                <div className="flex-1 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400 ml-1">Event Date</label>
                  <div className="relative">
                    <Calendar size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${data.eventDate ? 'text-pink-500' : 'text-stone-400'}`} />
                    <input
                      type="date"
                      className={`w-full bg-white border-2 rounded-xl pl-12 pr-4 py-3 outline-none transition-all font-bold text-stone-900 text-base shadow-sm ${data.eventDate ? 'border-pink-400 ring-4 ring-pink-50' : 'border-stone-100 hover:border-stone-200'}`}
                      value={data.eventDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setData({ ...data, eventDate: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Guests - Compact Grid */}
            {step === 3 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
                {GUEST_RANGES.map((g) => {
                  const isSelected = data.guestRange === g.value;
                  return (
                    <button
                      key={g.value}
                      onClick={() => setData({ ...data, guestRange: g.value })}
                      className={`group p-4 rounded-2xl text-center transition-all duration-300 border-2 ${isSelected
                        ? 'border-pink-500 bg-pink-50/50 shadow-md shadow-pink-100/50 scale-[1.02]'
                        : 'border-transparent bg-stone-50 hover:bg-white hover:border-pink-200 hover:shadow-sm'
                        }`}
                    >
                      <span className="text-3xl mb-2 block transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">{g.icon}</span>
                      <div className={`text-lg font-extrabold tracking-tight ${isSelected ? 'text-pink-900' : 'text-stone-900'}`}>
                        {g.value}
                      </div>
                      <div className="text-xs font-semibold text-stone-400 uppercase tracking-widest mt-1">Guests</div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Step 4: Budget - Compact Grid */}
            {step === 4 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-4xl mx-auto w-full">
                {BUDGET_RANGES.map((b) => {
                  const isSelected = data.budgetRange === b.value;
                  return (
                    <button
                      key={b.value}
                      onClick={() => setData({ ...data, budgetRange: b.value as BudgetRange })}
                      className={`p-4 rounded-2xl transition-all duration-300 flex items-center justify-between border-2 ${isSelected
                        ? 'border-pink-500 bg-pink-50/50 shadow-md shadow-pink-100/50 scale-[1.02]'
                        : 'border-transparent bg-stone-50 hover:bg-white hover:border-pink-200 hover:shadow-sm'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-500 ${isSelected ? 'bg-white shadow-sm text-pink-600' : 'bg-stone-100 text-stone-400'}`}>
                          <IndianRupee size={20} strokeWidth={isSelected ? 3 : 2} />
                        </div>
                        <div className={`font-bold text-lg tracking-tight ${isSelected ? 'text-pink-900' : 'text-stone-900'}`}>
                          {b.label}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-pink-500 border-pink-500 text-white' : 'border-stone-200 text-transparent'}`}>
                         <div className="w-1.5 h-1.5 bg-current rounded-full"></div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="px-8 pb-6 flex items-center justify-between">
          <div>
            {step > 1 && (
              <button
                onClick={prev}
                className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm text-stone-400 hover:text-stone-900 hover:bg-stone-50 transition-all border border-transparent hover:border-stone-200"
              >
                <ChevronLeft size={16} /> Back
              </button>
            )}
          </div>
          
          <button
            onClick={next}
            disabled={!isStepValid()}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all duration-300 shadow-lg ${isStepValid()
              ? 'bg-stone-900 text-white hover:bg-pink-600 hover:shadow-pink-500/30 hover:-translate-y-0.5'
              : 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200 shadow-none'
              }`}
          >
            {step === totalSteps ? 'Curate My Matches' : 'Continue'}
            {step === totalSteps ? <Sparkles size={16} /> : <ArrowRight size={16} />}
          </button>
        </div>

      </div>
    </div>
  );
};

export default OnboardingFlow;
