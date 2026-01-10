
import React, { useState } from 'react';
import { 
  X, ChevronRight, ChevronLeft, Calendar as CalendarIcon, 
  Users, MapPin, CheckCircle2, Sparkles, CreditCard, 
  ShieldCheck, ArrowRight, Info
} from 'lucide-react';
import { Vendor, User as UserType } from '../types';
import AvailabilityCalendar from './AvailabilityCalendar';

interface BookingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  vendor: Vendor;
  user: UserType | null;
  onComplete: (bookingData: any) => void;
}

const steps = [
  { id: 1, title: 'Schedule', icon: CalendarIcon },
  { id: 2, title: 'Details', icon: Users },
  { id: 3, title: 'Review', icon: ShieldCheck }
];

const BookingWizard: React.FC<BookingWizardProps> = ({ isOpen, onClose, vendor, user, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [bookingData, setBookingData] = useState({
    date: '',
    guests: 'Medium (150-300)',
    eventType: 'Wedding Ceremony',
    venue: '',
    notes: ''
  });

  if (!isOpen) return null;

  const handleNext = () => {
    if (currentStep < steps.length) setCurrentStep(currentStep + 1);
    else onComplete(bookingData);
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const isStepValid = () => {
    if (currentStep === 1) return !!bookingData.date;
    if (currentStep === 2) return !!bookingData.guests && !!bookingData.eventType;
    return true;
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose}></div>
      
      <div className="relative w-full max-w-4xl bg-white rounded-[3rem] overflow-hidden shadow-[0_32px_128px_rgba(0,0,0,0.3)] flex flex-col md:flex-row animate-in zoom-in-95 duration-500 min-h-[600px]">
        {/* Left Side: Context/Branding */}
        <div className="md:w-1/3 bg-slate-900 text-white p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/20 rounded-full blur-[80px] -mr-32 -mt-32"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] mb-8 text-violet-400">
              <Sparkles size={14} />
              Secure Reservation
            </div>
            
            <div className="mb-10">
              <img src={vendor.image} className="w-20 h-20 rounded-2xl object-cover border-2 border-white/10 mb-4 shadow-xl" alt={vendor.name} />
              <h2 className="text-3xl font-bold serif leading-tight">{vendor.name}</h2>
              <p className="text-white/50 text-xs mt-2 font-medium">{vendor.category} • {vendor.city}</p>
            </div>

            <div className="space-y-6">
              {steps.map((step) => (
                <div key={step.id} className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${currentStep === step.id ? 'bg-violet-600 text-white shadow-lg' : currentStep > step.id ? 'bg-green-500 text-white' : 'bg-white/10 text-white/30'}`}>
                    {currentStep > step.id ? <CheckCircle2 size={16} /> : step.id}
                  </div>
                  <div className={`text-[10px] font-black uppercase tracking-widest ${currentStep >= step.id ? 'text-white' : 'text-white/20'}`}>
                    {step.title}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-10 border-t border-white/5">
            <div className="flex items-center gap-3 text-blue-400 text-[10px] font-black uppercase tracking-widest">
              <ShieldCheck size={16} />
              ZelyBra Protection
            </div>
            <p className="text-white/30 text-[9px] mt-2 leading-relaxed">Your deposit is held in escrow and protected by our 100% Satisfaction Guarantee.</p>
          </div>
        </div>

        {/* Right Side: Step Content */}
        <div className="flex-grow p-8 md:p-12 flex flex-col bg-slate-50/50">
          <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors">
            <X size={24} />
          </button>

          <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
            {currentStep === 1 && (
              <div className="animate-in slide-in-from-right-4 duration-500">
                <h3 className="text-2xl font-bold text-slate-900 serif mb-2">Select Your Celebration Date</h3>
                <p className="text-slate-500 text-sm mb-8">Confirm availability for your special moment.</p>
                <div className="scale-95 origin-top">
                  <AvailabilityCalendar 
                    selectedDate={bookingData.date}
                    onDateSelect={(d) => setBookingData({...bookingData, date: d})}
                    bookedDates={[]} // In real app, this would be from props
                  />
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="animate-in slide-in-from-right-4 duration-500 space-y-8">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 serif mb-2">Event Specifications</h3>
                  <p className="text-slate-500 text-sm">Tell us more about the celebration you're envisioning.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Event Type</label>
                    <select 
                      value={bookingData.eventType}
                      onChange={(e) => setBookingData({...bookingData, eventType: e.target.value})}
                      className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
                    >
                      <option>Wedding Ceremony</option>
                      <option>Reception</option>
                      <option>Engagement</option>
                      <option>Sangeet / Mehendi</option>
                      <option>Cocktail Party</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Guest Capacity</label>
                    <select 
                      value={bookingData.guests}
                      onChange={(e) => setBookingData({...bookingData, guests: e.target.value})}
                      className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
                    >
                      <option>Intimate (&lt; 50)</option>
                      <option>Small (50-150)</option>
                      <option>Medium (150-300)</option>
                      <option>Large (300-500)</option>
                      <option>Grand (500+)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Venue Address (Optional)</label>
                  <div className="relative">
                    <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input 
                      className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-5 py-4 text-sm font-bold outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
                      placeholder="e.g. The Taj Mahal Palace, Mumbai"
                      value={bookingData.venue}
                      onChange={(e) => setBookingData({...bookingData, venue: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Special Requests</label>
                  <textarea 
                    className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:ring-2 focus:ring-violet-500/20 transition-all h-24 resize-none"
                    placeholder="Any specific themes or requirements?"
                    value={bookingData.notes}
                    onChange={(e) => setBookingData({...bookingData, notes: e.target.value})}
                  />
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="animate-in slide-in-from-right-4 duration-500">
                <h3 className="text-2xl font-bold text-slate-900 serif mb-2">Review Your Reservation</h3>
                <p className="text-slate-500 text-sm mb-8">Confirm the details before we finalize your inquiry.</p>

                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Quote</div>
                      <div className="text-2xl font-black text-slate-900">{vendor.price.split(' per')[0]}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Date</div>
                      <div className="text-sm font-bold text-slate-900">{bookingData.date ? new Date(bookingData.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A'}</div>
                    </div>
                  </div>
                  
                  <div className="p-6 grid grid-cols-2 gap-8">
                    <div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Service</div>
                      <div className="text-xs font-bold text-slate-700">{vendor.category}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Guest Range</div>
                      <div className="text-xs font-bold text-slate-700">{bookingData.guests}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Event</div>
                      <div className="text-xs font-bold text-slate-700">{bookingData.eventType}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Location</div>
                      <div className="text-xs font-bold text-slate-700">{bookingData.venue || vendor.city}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-green-50 rounded-2xl flex gap-3 items-center border border-green-100">
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg shadow-green-500/20">
                    <ShieldCheck size={16} />
                  </div>
                  <p className="text-[10px] text-green-700 font-bold leading-relaxed">
                    ZelyBra Gold Guarantee: We guarantee the best price and quality for this booking.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 pt-8 border-t border-slate-100 flex items-center justify-between">
            <button 
              onClick={handlePrev}
              className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${currentStep === 1 ? 'opacity-0 pointer-events-none' : 'text-slate-400 hover:text-slate-900'}`}
            >
              <ChevronLeft size={16} /> Previous
            </button>
            
            <button 
              disabled={!isStepValid()}
              onClick={handleNext}
              className={`flex items-center gap-3 px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl active:scale-95 ${isStepValid() ? 'bg-slate-900 text-white hover:bg-violet-600' : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'}`}
            >
              {currentStep === steps.length ? 'Confirm Booking' : 'Continue'} 
              {currentStep === steps.length ? <CheckCircle2 size={16} /> : <ChevronRight size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingWizard;
