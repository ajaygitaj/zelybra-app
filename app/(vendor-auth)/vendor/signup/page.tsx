'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, ArrowRight, Building2, CheckCircle2 } from 'lucide-react';

export default function VendorSignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState({
    businessName: '',
    email: '',
    password: '',
    confirmPassword: '',
    category: '',
    city: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const CATEGORIES = [
    'Luxury Banquets',
    'Farmhouses & Lawns',
    'Photographers',
    'Villas & Resorts',
    'Decorators',
    'Caterers',
    'Entertainment',
  ];

  function update(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
  }

  function validateStep1() {
    if (!formData.businessName.trim() || formData.businessName.length < 2) {
      setError('Business name must be at least 2 characters');
      return false;
    }
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (step === 1) {
      if (validateStep1()) setStep(2);
      return;
    }

    // Step 2 — submit
    if (!formData.category) {
      setError('Please select a category');
      return;
    }
    if (!formData.city.trim()) {
      setError('Please enter your city');
      return;
    }

    setLoading(true);
    try {
      // 1. Create the user account
      const signupRes = await fetch('/api/vendor-auth/sign-up/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.businessName,
        }),
      });

      if (!signupRes.ok) {
        const data = await signupRes.json().catch(() => ({}));
        const msg = data.message ?? data.error ?? JSON.stringify(data);
        setError(msg || 'Failed to create account. Email may already be in use.');
        return;
      }

      // 2. Sign in immediately
      const signinRes = await fetch('/api/vendor-auth/sign-in/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });

      if (!signinRes.ok) {
        router.push('/vendor/login');
        return;
      }

      // 3. Bootstrap vendor profile
      await fetch('/api/vendor/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          businessName: formData.businessName,
          category: formData.category,
          city: formData.city,
        }),
      });

      router.push('/vendor/dashboard');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputClass = 'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm transition-shadow';

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 shadow-lg shadow-purple-500/25 mb-4">
            <span className="text-white text-2xl font-black">Z</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Join as a Vendor</h1>
          <p className="text-gray-500 text-sm mt-1">Start growing your event business on Zelybra</p>
        </div>

        {/* Progress steps */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className={`flex items-center gap-2 text-sm font-medium ${step >= 1 ? 'text-purple-600' : 'text-gray-400'}`}>
            {step > 1 ? (
              <CheckCircle2 size={18} className="text-purple-600" />
            ) : (
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs ${step === 1 ? 'border-purple-600 bg-purple-600 text-white' : 'border-gray-300'}`}>1</div>
            )}
            Account
          </div>
          <div className="w-8 h-px bg-gray-200" />
          <div className={`flex items-center gap-2 text-sm font-medium ${step >= 2 ? 'text-purple-600' : 'text-gray-400'}`}>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs ${step === 2 ? 'border-purple-600 bg-purple-600 text-white' : 'border-gray-300'}`}>2</div>
            Business
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl p-8 shadow-xl shadow-gray-100/80 border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-5">

            {step === 1 ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <Building2 size={14} className="inline mr-1.5 text-purple-500" />
                    Business / Brand Name *
                  </label>
                  <input
                    type="text"
                    value={formData.businessName}
                    onChange={(e) => update('businessName', e.target.value)}
                    required
                    placeholder="e.g. The Grand Pavilion"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => update('email', e.target.value)}
                    required
                    placeholder="you@yourbusiness.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Password *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => update('password', e.target.value)}
                      required
                      placeholder="Minimum 8 characters"
                      className={`${inputClass} pr-11`}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password *</label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => update('confirmPassword', e.target.value)}
                    required
                    placeholder="Repeat your password"
                    className={inputClass}
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Business Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => update('category', e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select your primary category</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Primary City *</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => update('city', e.target.value)}
                    required
                    placeholder="e.g. Mumbai, Delhi, Bangalore"
                    className={inputClass}
                  />
                </div>

                <div className="bg-purple-50 rounded-xl p-4 text-sm text-purple-700">
                  <p className="font-semibold mb-1">What happens next?</p>
                  <ul className="space-y-1 text-purple-600 text-xs">
                    <li>✓ Your account is created instantly</li>
                    <li>✓ Add listings and packages from your dashboard</li>
                    <li>✓ Our team reviews and verifies your profile</li>
                  </ul>
                </div>
              </>
            )}

            {error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <div className="flex gap-3">
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors text-sm"
                >
                  Back
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm flex items-center justify-center gap-2 shadow-md shadow-purple-500/20"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Creating account...
                  </>
                ) : step === 1 ? (
                  <>
                    Continue
                    <ArrowRight size={16} />
                  </>
                ) : (
                  <>
                    Create Vendor Account
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <Link href="/vendor/login" className="font-semibold text-purple-600 hover:text-purple-700">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-gray-400 text-xs mt-6">
          Are you a customer?{' '}
          <Link href="/" className="hover:text-gray-600 underline underline-offset-2">
            Back to Zelybra
          </Link>
        </p>
      </div>
    </div>
  );
}
