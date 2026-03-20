import React, { useState, useEffect, useRef } from 'react';
import { OnboardingData, CelebrationType, GuestRange, BudgetRange, CELEBRATION_LABELS } from '../types';
import { CELEBRATION_TYPES, GUEST_RANGES, BUDGET_RANGES, TOP_CITIES } from '../constants';
import {
  MapPin, Calendar, IndianRupee,
  ArrowRight, ChevronLeft, Sparkles, Loader2, Navigation, Info
} from 'lucide-react';
import { savePlanningProgress, getPlanningProgress } from '../services/sessionPersistence';

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
  initialCelebrationType?: CelebrationType;
  initialCity?: string;
  initialGuests?: string;
}

const CELEBRATION_THEMES = [
  { id: 'elegant', label: 'Elegant & Classic', icon: '✨' },
  { id: 'grand', label: 'Royal & Grand', icon: '👑' },
  { id: 'minimal', label: 'Modern Minimalist', icon: '🤍' },
  { id: 'traditional', label: 'Rich & Traditional', icon: '🌺' }
];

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
  const [direction, setDirection] = useState<'left' | 'right'>('left');
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [data, setData] = useState<OnboardingData & { theme?: string }>(() => {
    if (savedSession) {
      return {
        celebrationType: savedSession.celebrationType || initialCelebrationType || ('' as CelebrationType),
        city: savedSession.city || initialCity || 'Mumbai',
        eventDate: savedSession.eventDate || '',
        guestRange: savedSession.guestRange || (initialGuests as any) || '50-100',
        budgetRange: savedSession.budgetRange || '₹25K-50K',
        preferences: {},
        theme: ''
      };
    }
    return {
      celebrationType: initialCelebrationType || ('' as CelebrationType),
      city: initialCity || 'Mumbai',
      eventDate: '',
      guestRange: (initialGuests as any) || '50-100',
      budgetRange: '₹25K-50K',
      preferences: {},
      theme: ''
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

  const totalSteps = 5; // Added Theme Step

  const loadingSteps = [
    "Analyzing your celebration style...",
    "Applying your desired vibe...",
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
        onComplete(data as OnboardingData);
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
      case 5: return !!data.theme;
      default: return true;
    }
  };

  const next = () => {
    if (!isStepValid()) return;
    if (step < totalSteps) {
      setDirection('left');
      setStep(step + 1);
    } else {
      setIsGenerating(true);
    }
  };
  
  const prev = () => {
    if (step > 1) {
      setDirection('right');
      setStep(step - 1);
    }
  };

  const stepMeta = [
    { question: "What are we celebrating?", subtext: "Let's start by defining the occasion." },
    { question: "Where & when is the magic happening?", subtext: "We'll find the best available vendors near you." },
    { question: "How many people are joining?", subtext: "This helps us size venues and catering correctly." },
    { question: "What's your comfortable budget?", subtext: "We'll show beautiful options across all ranges." },
    { question: "What's your celebration vibe?", subtext: "This helps us personalize your vendor matches." } // New Step
  ];

  const currentStep = stepMeta[step - 1];

  // Dynamic Evolving Sentence
  const renderDynamicSentence = () => {
    if (step === 1 && !data.celebrationType) return <span className="text-stone-400">Let's craft your perfect celebration...</span>;
    return (
      <span className="text-stone-500 font-medium text-[13px] sm:text-sm md:text-base leading-relaxed max-w-[90%] mx-auto block">
        Planning a <span className="text-pink-600 font-bold bg-pink-50/50 px-2 py-0.5 rounded-md inline-block whitespace-nowrap">{data.celebrationType ? CELEBRATION_LABELS[data.celebrationType] : 'celebration'}</span>
        {(step > 1 || (data.city && data.eventDate)) && (
          <>
            {' '}in <span className="text-stone-900 font-bold border-b border-stone-200 inline-block whitespace-nowrap">{data.city || 'your city'}</span>
            {' '}around <span className="text-stone-900 font-bold border-b border-stone-200 inline-block whitespace-nowrap">{data.eventDate ? new Date(data.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'this date'}</span>
          </>
        )}
        {(step > 2 || (data.guestRange && step > 2)) && (
          <>
            {' '}for <span className="text-stone-900 font-bold border-b border-stone-200 inline-block whitespace-nowrap">{data.guestRange} guests</span>
          </>
        )}
        {(step > 3 || (data.budgetRange && step > 3)) && (
          <>
            {' '}with a <span className="text-stone-900 font-bold border-b border-stone-200 inline-block whitespace-nowrap">{data.budgetRange}</span> budget
          </>
        )}
        {(step > 4 || (data.theme && step > 4)) && (
          <>
            {' '}matching a <span className="text-pink-600 font-bold bg-pink-50/50 px-2 py-0.5 rounded-md inline-block whitespace-nowrap capitalize">{data.theme}</span> vibe
          </>
        )}
        .
      </span>
    );
  };

  const getBudgetImpact = (budget: string) => {
    switch (budget) {
      case '₹25K-50K': return 'Perfect for ~5 premium decorators & basics';
      case '₹50K-1L': return 'Great for full venue styling & catering options';
      case '₹1L-2L': return 'Ideal for grand setups & comprehensive services';
      case '₹2L-5L': return 'Unlocks elite venues & luxury styling';
      default: return 'Custom premium options available';
    }
  };

  if (isGenerating) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6 bg-[#FAFAFA] overflow-hidden relative">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-pink-200/30 rounded-full blur-[100px] animate-pulse"></div>
          <div className="absolute bottom-[20%] right-[20%] w-80 h-80 bg-amber-100/40 rounded-full blur-[100px] animate-pulse delay-1000"></div>
          <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-50/40 rounded-full blur-[120px] animate-pulse delay-500"></div>
        </div>

        <div className="relative z-10 w-full max-w-sm bg-white/90 backdrop-blur-2xl rounded-3xl p-8 md:p-10 text-center shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white/60">
          <div className="relative mb-6 w-20 h-20 md:w-24 md:h-24 mx-auto">
            <div className="absolute inset-0 bg-pink-50 rounded-full animate-ping opacity-60"></div>
            <div className="relative bg-gradient-to-tr from-pink-50 to-amber-50 rounded-full w-full h-full flex items-center justify-center shadow-inner border border-white">
              <Sparkles className="text-pink-400 animate-pulse" size={32} strokeWidth={1.5} />
            </div>
            <Loader2 className="absolute -inset-4 w-28 h-28 md:w-32 md:h-32 text-pink-200 animate-spin opacity-50" strokeWidth={1} />
          </div>

          <h2 className="text-xl md:text-2xl font-bold text-stone-800 mb-2 font-serif italic tracking-normal">Your Plan is Ready</h2>
          
          <div className="h-14 md:h-16 flex flex-col items-center justify-center relative overflow-hidden">
             {loadingSteps.map((s, i) => (
                <div 
                  key={i} 
                  className={`absolute w-full px-2 text-center transition-all duration-700 transform ${i === loadingStep ? 'translate-y-0 opacity-100' : i < loadingStep ? '-translate-y-6 opacity-0' : 'translate-y-6 opacity-0'}`}
                >
                  <span className="text-stone-500 font-medium text-[13px] md:text-sm">{s}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    );
  }

  const percentage = Math.round(((step - 1) / totalSteps) * 100) || 5;

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center py-4 px-4 bg-[#F8F7F5] overflow-hidden relative font-sans">
      <style>{`
        @keyframes slideLeft {
          from { opacity: 0; transform: translateX(40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideRight {
          from { opacity: 0; transform: translateX(-40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-left { animation: slideLeft 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slide-right { animation: slideRight 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>

      {/* Celebration Mood Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-pink-100/30 blur-[100px] md:blur-[140px] mix-blend-multiply transition-colors duration-1000"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[50vw] h-[50vw] md:w-[40vw] md:h-[40vw] rounded-full bg-amber-100/30 blur-[80px] md:blur-[120px] mix-blend-multiply transition-colors duration-1000"></div>
        <div className="absolute top-[30%] left-[60%] w-[40vw] h-[40vw] md:w-[30vw] md:h-[30vw] rounded-full bg-indigo-50/40 blur-[90px] md:blur-[120px] mix-blend-multiply transition-colors duration-1000"></div>
      </div>

      <div className="w-full max-w-4xl bg-white/90 backdrop-blur-3xl rounded-3xl md:rounded-[2rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-white relative z-10 flex flex-col min-h-[500px]">
        
        {/* Header Progress */}
        <div className="pt-6 md:pt-8 px-6 md:px-10 pb-4 text-center border-b border-stone-100/40">
          <div className="flex justify-center items-center gap-2 md:gap-3 mb-4 md:mb-5">
            <span className="text-[9px] md:text-[10px] font-bold tracking-widest uppercase text-stone-400 hidden sm:inline-block">Planning Progress</span>
            <div className="w-24 md:w-32 h-1.5 bg-stone-100 rounded-full overflow-hidden">
               <div className="h-full bg-pink-400 rounded-full transition-all duration-1000 ease-out" style={{ width: `${percentage}%` }}></div>
            </div>
            <span className="text-[11px] md:text-xs font-bold text-pink-500">✨ {percentage}%</span>
          </div>
          <div className="min-h-[24px] flex items-center justify-center transition-all duration-500">
            {renderDynamicSentence()}
          </div>
        </div>

        {/* Dynamic Form Content */}
        <div className="px-5 sm:px-8 md:px-10 py-6 md:py-8 flex-grow flex flex-col justify-center overflow-x-hidden">
          <div className="text-center mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-normal text-stone-800 tracking-tight mb-1.5 md:mb-2 font-serif pr-[2px]">{currentStep.question}</h1>
            <p className="text-stone-400 text-[13px] md:text-sm">{currentStep.subtext}</p>
          </div>

          <div key={step} className={`w-full ${direction === 'left' ? 'animate-slide-left' : 'animate-slide-right'}`}>
            {/* Step 1: Occasion - True Borderless Soft Shadow Glow */}
            {step === 1 && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                {CELEBRATION_TYPES.map((c) => {
                  const isSelected = data.celebrationType === c.type;
                  return (
                     <button
                        key={c.type}
                        onClick={() => setData({ ...data, celebrationType: c.type })}
                        className={`group p-4 md:p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-all duration-500 transform ${isSelected
                          ? 'bg-gradient-to-br from-pink-50/80 to-pink-50/20 shadow-[0_8px_30px_rgb(236,72,153,0.15)] scale-[1.03] border-transparent'
                          : 'bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_20px_rgb(0,0,0,0.06)] hover:-translate-y-0.5 border border-stone-50/50'
                          }`}
                      >
                      <div className={`text-2xl md:text-4xl mb-2 md:mb-3 transition-transform duration-500 group-hover:scale-110 ${isSelected ? 'animate-bounce-slight scale-110' : ''}`}>
                        {c.icon}
                      </div>
                      <span className={`text-[13px] md:text-sm font-semibold tracking-tight ${isSelected ? 'text-pink-900' : 'text-stone-500 group-hover:text-stone-800'}`}>{c.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Step 2: Location & Date */}
            {step === 2 && (
              <div className="flex flex-col md:flex-row gap-5 md:gap-6 max-w-3xl mx-auto w-full">
                {/* City */}
                <div className="flex-1 space-y-2" ref={searchRef}>
                  <label htmlFor="onboarding-city" className="text-[10px] md:text-[11px] font-bold uppercase tracking-widest text-stone-400 ml-1">City</label>
                  <div className="relative">
                    <div className={`flex items-center gap-2.5 md:gap-3 bg-white rounded-2xl px-4 py-3.5 md:px-5 md:py-4 transition-all shadow-[0_2px_10px_rgba(0,0,0,0.03)] border ${searchQuery ? 'border-transparent shadow-[0_8px_20px_rgb(236,72,153,0.12)]' : 'border-stone-50/50 hover:shadow-[0_8px_20px_rgb(0,0,0,0.06)]'}`}>
                      <MapPin size={18} className={searchQuery ? 'text-pink-500' : 'text-stone-300'} />
                      <input
                        id="onboarding-city"
                        name="city"
                        type="text"
                        placeholder="Where?"
                        className="bg-transparent border-none outline-none text-stone-800 font-semibold text-sm md:text-base w-full placeholder:text-stone-300 placeholder:font-medium"
                        value={searchQuery || data.city}
                        onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                        onFocus={() => setShowSuggestions(true)}
                      />
                      <button onClick={detectLocation} className="text-stone-400 hover:text-pink-500 transition-colors p-1" title="Use my location">
                        <Navigation size={16} />
                      </button>
                    </div>

                    {showSuggestions && searchQuery.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl rounded-2xl border border-stone-100 shadow-[0_20px_40px_rgb(0,0,0,0.08)] overflow-hidden z-20 max-h-48 overflow-y-auto">
                        {filteredCities.length > 0 ? filteredCities.map((city, idx) => (
                          <button
                            key={idx}
                            onClick={() => { setData({ ...data, city: city.value }); setSearchQuery(city.value); setShowSuggestions(false); }}
                            className="w-full px-4 md:px-5 py-3 md:py-3.5 text-left hover:bg-stone-50 flex items-center gap-3 transition-colors border-b border-stone-50 last:border-0"
                          >
                            <span className="text-[13px] md:text-sm font-semibold text-stone-700">{city.value}</span>
                          </button>
                        )) : (
                          <div className="px-5 py-4 text-stone-400 text-[13px] md:text-xs font-medium">No cities found</div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Quick Pills */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {['Mumbai', 'Delhi NCR', 'Bangalore'].map(city => (
                      <button
                        key={city}
                        onClick={() => { setData({ ...data, city }); setSearchQuery(city); }}
                        className={`px-3 py-1.5 rounded-full text-[11px] md:text-xs font-medium transition-all ${data.city === city
                          ? 'bg-pink-50 text-pink-700 shadow-[0_2px_8px_rgba(236,72,153,0.1)]'
                          : 'bg-white text-stone-500 shadow-[0_1px_4px_rgba(0,0,0,0.04)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]'
                          }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date */}
                <div className="flex-1 space-y-2">
                  <label htmlFor="onboarding-date" className="text-[10px] md:text-[11px] font-bold uppercase tracking-widest text-stone-400 ml-1">Event Date</label>
                  <div className="relative">
                    <Calendar size={18} className={`absolute left-4 md:left-5 top-1/2 -translate-y-1/2 ${data.eventDate ? 'text-pink-500' : 'text-stone-300'}`} />
                    <input
                      id="onboarding-date"
                      name="eventDate"
                      type="date"
                      className={`w-full bg-white rounded-2xl pl-10 md:pl-12 pr-4 md:pr-5 py-3.5 md:py-4 outline-none transition-all font-semibold text-stone-800 text-sm md:text-base shadow-[0_2px_10px_rgba(0,0,0,0.03)] border ${data.eventDate ? 'border-transparent shadow-[0_8px_20px_rgb(236,72,153,0.12)]' : 'border-stone-50/50 hover:shadow-[0_8px_20px_rgb(0,0,0,0.06)]'}`}
                      value={data.eventDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setData({ ...data, eventDate: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Guests */}
            {step === 3 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-w-3xl mx-auto">
                {GUEST_RANGES.map((g) => {
                  const isSelected = data.guestRange === g.value;
                  return (
                    <button
                      key={g.value}
                      onClick={() => setData({ ...data, guestRange: g.value })}
                      className={`group p-4 md:p-6 rounded-2xl text-center transition-all duration-500 transform ${isSelected
                          ? 'bg-gradient-to-br from-pink-50/80 to-pink-50/20 shadow-[0_8px_30px_rgb(236,72,153,0.15)] scale-[1.03] border-transparent'
                          : 'bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_20px_rgb(0,0,0,0.06)] hover:-translate-y-0.5 border border-stone-50/50'
                        }`}
                    >
                      <span className="text-2xl md:text-4xl mb-2 md:mb-3 block transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">{g.icon}</span>
                      <div className={`text-base md:text-lg font-bold tracking-tight ${isSelected ? 'text-pink-900' : 'text-stone-600'}`}>
                        {g.value}
                      </div>
                      <div className="text-[9px] md:text-[10px] font-semibold text-stone-400 uppercase tracking-widest mt-0.5 md:mt-1">Guests</div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Step 4: Budget */}
            {step === 4 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-4xl mx-auto w-full">
                {BUDGET_RANGES.map((b) => {
                  const isSelected = data.budgetRange === b.value;
                  return (
                    <button
                      key={b.value}
                      onClick={() => setData({ ...data, budgetRange: b.value as BudgetRange })}
                      className={`p-4 md:p-5 rounded-2xl transition-all duration-500 flex items-center justify-between group transform ${isSelected
                          ? 'bg-gradient-to-br from-pink-50/80 to-pink-50/20 shadow-[0_8px_30px_rgb(236,72,153,0.15)] scale-[1.02] border-transparent'
                          : 'bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_20px_rgb(0,0,0,0.06)] hover:-translate-y-0.5 border border-stone-50/50'
                        }`}
                    >
                      <div className="flex items-center gap-3 md:gap-3.5">
                        <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center transition-transform duration-500 ${isSelected ? 'bg-white shadow-[0_2px_10px_rgb(236,72,153,0.2)] text-pink-500' : 'bg-stone-50 text-stone-400 group-hover:bg-stone-100 group-hover:text-stone-500'}`}>
                          <IndianRupee size={18} strokeWidth={isSelected ? 2.5 : 2} className="md:w-5 md:h-5" />
                        </div>
                        <div className={`font-semibold text-base md:text-lg tracking-tight transition-colors ${isSelected ? 'text-pink-900' : 'text-stone-600 group-hover:text-stone-800'}`}>
                          {b.label}
                        </div>
                      </div>
                      <div className={`w-2 h-2 rounded-full transition-colors ${isSelected ? 'bg-pink-500 shadow-[0_0_8px_rgb(236,72,153,0.5)]' : 'bg-stone-200'}`}>
                      </div>
                    </button>
                  );
                })}
                
                {data.budgetRange && (
                   <div className="col-span-1 sm:col-span-2 md:col-span-3 mt-2 md:mt-4 text-center animate-fade-in-up">
                      <div className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-pink-50/80 text-pink-700 text-[11px] md:text-xs font-bold rounded-full shadow-sm mx-auto md:mx-0">
                         <Info size={12} className="md:w-[14px] md:h-[14px]" />
                         {getBudgetImpact(data.budgetRange)}
                      </div>
                   </div>
                )}
              </div>
            )}

            {/* Step 5: Themes/Vibe - New Step */}
            {step === 5 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-w-4xl mx-auto w-full">
                {CELEBRATION_THEMES.map((theme) => {
                  const isSelected = data.theme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      onClick={() => setData({ ...data, theme: theme.id })}
                      className={`group p-4 md:p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-all duration-500 transform ${isSelected
                          ? 'bg-gradient-to-br from-pink-50/80 to-pink-50/20 shadow-[0_8px_30px_rgb(236,72,153,0.15)] scale-[1.03] border-transparent'
                          : 'bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_20px_rgb(0,0,0,0.06)] hover:-translate-y-0.5 border border-stone-50/50'
                        }`}
                    >
                      <div className={`text-2xl md:text-4xl mb-2 md:mb-3 transition-transform duration-500 group-hover:scale-110 ${isSelected ? 'animate-bounce-slight scale-110' : ''}`}>
                        {theme.icon}
                      </div>
                      <span className={`text-[13px] md:text-sm font-semibold tracking-tight ${isSelected ? 'text-pink-900' : 'text-stone-500 group-hover:text-stone-800'}`}>{theme.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="px-6 md:px-10 pb-6 md:pb-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 sm:gap-0 mt-auto md:mt-0">
          <div className="w-full sm:w-auto flex justify-center sm:justify-start">
            {step > 1 && (
              <button
                onClick={prev}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-[13px] md:text-sm text-stone-400 hover:text-stone-800 transition-all hover:-translate-x-0.5 w-full sm:w-auto"
              >
                <ChevronLeft size={16} /> Back
              </button>
            )}
          </div>
          
          <button
            onClick={next}
            disabled={!isStepValid()}
            className={`flex items-center justify-center w-full sm:w-auto gap-2 md:gap-2.5 px-6 md:px-8 py-3.5 rounded-xl font-bold text-[13px] md:text-sm transition-all duration-300 shadow-[0_4px_14px_0_rgba(0,0,0,0.06)] ${isStepValid()
              ? 'bg-stone-900 text-white hover:bg-pink-600 hover:shadow-[0_8px_30px_rgb(236,72,153,0.3)] hover:-translate-y-0.5'
              : 'bg-stone-100/50 text-stone-300 cursor-not-allowed border border-stone-200/50 shadow-none'
              }`}
          >
            {step === totalSteps ? 'See Your Selected Plan' : 'Continue'}
            {step === totalSteps ? <Sparkles size={16} className="md:w-[18px] md:h-[18px]" /> : <ArrowRight size={16} className="md:w-[18px] md:h-[18px]" />}
          </button>
        </div>

      </div>
    </div>
  );
};

export default OnboardingFlow;
