
import React, { useState } from 'react';
import { X, Phone, Mail, User as UserIcon, ArrowRight, MapPin, ChevronLeft, Check } from 'lucide-react';
import { User, UserRole } from '../types';
import { TOP_CITIES } from '../constants';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}

type AuthStep = 'contact' | 'otp' | 'details';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [step, setStep] = useState<AuthStep>('contact');
  const [contactType, setContactType] = useState<'phone' | 'email'>('phone');
  const [formData, setFormData] = useState({
    phone: '',
    email: '',
    otp: '',
    name: '',
    city: 'Mumbai'
  });
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendOTP = () => {
    if (contactType === 'phone' && formData.phone.length < 10) return;
    if (contactType === 'email' && !formData.email.includes('@')) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
    }, 1000);
  };

  const handleVerifyOTP = () => {
    if (formData.otp.length !== 6) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('details');
    }, 800);
  };

  const handleComplete = () => {
    if (!formData.name.trim() || !formData.city) return;

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: formData.name,
      phone: contactType === 'phone' ? formData.phone : '+91 9999999999',
      email: contactType === 'email' ? formData.email : undefined,
      city: formData.city,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
      role: UserRole.User,
      createdAt: new Date().toISOString()
    };
    onLogin(newUser);
    onClose();
    setStep('contact');
    setFormData({ phone: '', email: '', otp: '', name: '', city: 'Mumbai' });
  };

  const handleBack = () => {
    if (step === 'otp') setStep('contact');
    else if (step === 'details') setStep('otp');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-white/80 text-stone-400 hover:text-stone-800 transition-colors z-10"
        >
          <X size={18} />
        </button>

        {/* Header - Light Theme with Pink Accent */}
        <div className="bg-gradient-to-br from-pink-50 via-white to-fuchsia-50 p-8 relative overflow-hidden border-b border-pink-100">
          <div className="absolute top-0 right-0 w-32 h-32 bg-pink-200/40 rounded-full blur-3xl -mr-16 -mt-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-fuchsia-200/30 rounded-full blur-2xl -ml-12 -mb-12" />
          <div className="relative z-10">
            <div className="text-xs font-bold text-pink-600 mb-2 uppercase tracking-wider">
              {step === 'contact' && 'Quick Sign In'}
              {step === 'otp' && 'Verification'}
              {step === 'details' && 'Almost There'}
            </div>
            <h2 className="text-2xl font-display font-bold text-stone-900 mb-1">
              {step === 'contact' && 'Welcome'}
              {step === 'otp' && 'Enter Code'}
              {step === 'details' && 'Your Profile'}
            </h2>
            <p className="text-stone-500 text-sm">
              {step === 'contact' && 'Sign in with phone or email - no password needed.'}
              {step === 'otp' && `We've sent a 6-digit code to your ${contactType}.`}
              {step === 'details' && 'Just a few details to personalize your experience.'}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Step Indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {['contact', 'otp', 'details'].map((s, idx) => (
              <div
                key={s}
                className={`h-1 rounded-full transition-all ${s === step ? 'w-6 bg-pink-600' :
                  ['contact', 'otp', 'details'].indexOf(step) > idx ? 'w-3 bg-emerald-500' : 'w-3 bg-stone-200'
                  }`}
              />
            ))}
          </div>

          {/* Contact Step */}
          {step === 'contact' && (
            <div className="space-y-5">
              <div className="flex bg-stone-100 rounded-xl p-1">
                <button
                  onClick={() => setContactType('phone')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-medium transition-all ${contactType === 'phone' ? 'bg-white text-pink-600 shadow-sm' : 'text-stone-500'
                    }`}
                >
                  <Phone size={14} /> Phone
                </button>
                <button
                  onClick={() => setContactType('email')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-medium transition-all ${contactType === 'email' ? 'bg-white text-pink-600 shadow-sm' : 'text-stone-500'
                    }`}
                >
                  <Mail size={14} /> Email
                </button>
              </div>

              {contactType === 'phone' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-stone-500 ml-1">Phone Number</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-medium">+91</div>
                    <input
                      type="tel"
                      maxLength={10}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-12 pr-4 py-3 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                    />
                  </div>
                </div>
              )}

              {contactType === 'email' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-stone-500 ml-1">Email Address</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      type="email"
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleSendOTP}
                disabled={isLoading || (contactType === 'phone' ? formData.phone.length < 10 : !formData.email.includes('@'))}
                className="w-full bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-700 hover:to-fuchsia-700 disabled:from-stone-300 disabled:to-stone-300 text-white py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-600/25"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Send OTP <ArrowRight size={14} /></>
                )}
              </button>
            </div>
          )}

          {/* OTP Step */}
          {step === 'otp' && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-500 ml-1">6-Digit Code</label>
                <input
                  type="text"
                  maxLength={6}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-center text-xl font-bold tracking-[0.4em] outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                  placeholder="• • • • • •"
                  value={formData.otp}
                  onChange={e => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '') })}
                  autoFocus
                />
              </div>

              <p className="text-center text-xs text-stone-400">
                Didn't receive code? <button className="text-pink-600 font-medium hover:underline">Resend</button>
              </p>

              <button
                onClick={handleVerifyOTP}
                disabled={isLoading || formData.otp.length !== 6}
                className="w-full bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-700 hover:to-fuchsia-700 disabled:from-stone-300 disabled:to-stone-300 text-white py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-600/25"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Verify <Check size={14} /></>
                )}
              </button>

              <button
                onClick={handleBack}
                className="w-full text-center text-xs font-medium text-stone-400 hover:text-pink-600 transition-colors flex items-center justify-center gap-1"
              >
                <ChevronLeft size={14} /> Change {contactType}
              </button>
            </div>
          )}

          {/* Details Step */}
          {step === 'details' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-500 ml-1">Full Name</label>
                <div className="relative">
                  <UserIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    required
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                    placeholder="E.g. Priya Sharma"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-500 ml-1">Your City</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                  <select
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all appearance-none cursor-pointer"
                    value={formData.city}
                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                  >
                    {TOP_CITIES.slice(0, 15).map(c => (
                      <option key={c.value} value={c.value}>{c.value}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={handleComplete}
                disabled={!formData.name.trim()}
                className="w-full bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-700 hover:to-fuchsia-700 disabled:from-stone-300 disabled:to-stone-300 text-white py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-600/25 mt-2"
              >
                Start Celebrating <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
