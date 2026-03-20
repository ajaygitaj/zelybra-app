'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, ArrowRight, LayoutDashboard } from 'lucide-react';

export default function VendorLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showMobileLogin, setShowMobileLogin] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/vendor-auth/sign-in/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message ?? 'Invalid email or password');
        return;
      }

      // Verify it's actually a vendor account using the sign-in response
      const role = data?.user?.role;
      if (role !== 'vendor') {
        setError('This account does not have vendor access. Please sign up as a vendor.');
        await fetch('/api/vendor-auth/sign-out', { method: 'POST', credentials: 'include' });
        return;
      }

      router.push('/vendor/dashboard');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-slate-900 lg:bg-white flex flex-col lg:flex-row relative overflow-hidden">
      
      {/* MOBILE LANDING PAGE VIEW (Default on mobile, hidden on desktop or when login is open) */}
      {!showMobileLogin && (
        <div className="lg:hidden flex flex-col min-h-[100dvh] w-full bg-slate-900 relative px-6 py-10 overflow-y-auto" style={{ backgroundImage: "url('/assets/images/auth-bg.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
          
          {/* Gradient Overlay & Glows */}
          <div className="absolute inset-0 bg-slate-950/85 z-0" />
          <div className="absolute -top-[5%] -left-[10%] w-[80%] h-[50%] rounded-full bg-purple-600/30 blur-[100px] z-0 pointer-events-none" />
          <div className="absolute top-[30%] -right-[20%] w-[70%] h-[70%] rounded-full bg-pink-600/30 blur-[120px] z-0 pointer-events-none" />

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center flex-1 w-full max-w-sm mx-auto">
            
            {/* Brand */}
            <div className="flex flex-col items-center gap-4 mt-6 mb-12">
              <div className="w-16 h-16 relative bg-white/10 border border-white/20 backdrop-blur-md rounded-[20px] flex items-center justify-center shadow-[0_8px_32px_rgba(255,255,255,0.05)]">
                <img src="/assets/logo.png" alt="Zelybra" className="h-10 w-auto brightness-0 invert" />
              </div>
              <span className="text-3xl font-bold tracking-tight text-white drop-shadow-sm">Zelybra Vendor</span>
            </div>

            <div className="text-center w-full flex flex-col items-center flex-1">
              <h1 className="text-4xl font-bold text-white leading-[1.2] tracking-tight mb-4">
                Grow your <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">wedding business</span>
              </h1>
              <p className="text-[15px] text-slate-300 mb-8 leading-relaxed px-2">
                Join thousands of vendors getting real bookings, managing their calendar, and growing their revenue to the next level.
              </p>

              {/* CTAs */}
              <div className="w-full space-y-3.5 mb-10">
                <Link href="/vendor/signup" className="w-full flex items-center justify-center py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-base hover:shadow-[0_4px_20px_rgba(168,85,247,0.3)] active:scale-[0.98] transition-all">
                  Start Listing
                </Link>
                <button onClick={() => setShowMobileLogin(true)} className="w-full flex items-center justify-center py-4 rounded-xl bg-white text-slate-900 border border-white font-bold text-base hover:bg-gray-50 active:scale-[0.98] transition-all shadow-md">
                  Already a vendor? Sign in
                </button>
              </div>

              {/* Value Props */}
              <div className="flex flex-col gap-5 text-left w-full mb-4">
                <div className="flex items-start gap-3.5 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                  </div>
                  <div>
                    <p className="text-white font-semibold text-[15px]">Real Customers</p>
                    <p className="text-slate-400 text-[13px] mt-0.5 leading-snug">Reach thousands of engaged couples looking for venues & vendors.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3.5 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md">
                  <div className="w-10 h-10 rounded-full bg-pink-500/20 text-pink-300 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <div>
                    <p className="text-white font-semibold text-[15px]">All in one place</p>
                    <p className="text-slate-400 text-[13px] mt-0.5 leading-snug">Manage messages, bookings, and your calendar seamlessly.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                  </div>
                  <div>
                    <p className="text-white font-semibold text-[15px]">Track Performance</p>
                    <p className="text-slate-400 text-[13px] mt-0.5 leading-snug">View powerful analytics to see exactly how your business is growing.</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 mb-2">
                 <Link href="/" className="text-[13px] text-slate-400 hover:text-white underline underline-offset-2 transition-colors">Return to main site</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMBINED DESKTOP VIEW & MOBILE LOGIN VIEW (only rendered on Mobile if showMobileLogin is true) */}
      <div className={`w-full min-h-[100dvh] lg:min-h-screen flex-col lg:flex-row relative flex-1 ${!showMobileLogin ? 'hidden lg:flex' : 'flex'}`}>
        
        {/* Top Mobile Hero / Left Desktop Panel */}
        <div 
          className="w-full lg:w-1/2 h-[42dvh] lg:h-auto lg:min-h-screen relative bg-slate-900 lg:border-r border-slate-800 overflow-hidden flex flex-col justify-start lg:justify-between px-6 pt-12 pb-8 lg:p-12 items-center lg:items-start text-center lg:text-left" 
          style={{ backgroundImage: "url('/assets/images/auth-bg.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
          {/* Gradient Overlay & Glows */}
          <div className="absolute inset-0 bg-slate-950/80 z-0" />
          <div className="absolute -top-[10%] -left-[10%] w-[70%] h-[70%] rounded-full bg-purple-600/40 lg:bg-purple-600/30 blur-[100px] lg:blur-[120px] z-0 pointer-events-none" />
          <div className="absolute top-[30%] lg:top-[40%] -right-[20%] w-[60%] h-[60%] rounded-full bg-pink-600/40 lg:bg-pink-600/20 blur-[100px] lg:blur-[120px] z-0 pointer-events-none" />

          {/* Brand Header */}
          <div className="relative z-10 flex lg:flex-row flex-col items-center gap-4 lg:gap-3.5 mt-2 lg:mt-0">
            <div className="w-16 h-16 lg:w-16 lg:h-16 relative bg-white/10 lg:bg-white border border-white/20 lg:border-none backdrop-blur-md lg:backdrop-blur-none rounded-2xl flex items-center justify-center shadow-[0_8px_32px_rgba(255,255,255,0.05)] lg:shadow-white/5 transition-all">
              {/* White logo for mobile, dark/colored logo for desktop */}
              <img src="/assets/logo.png" alt="Zelybra" className="h-10 w-auto lg:hidden brightness-0 invert" />
              <img src="/assets/logo.png" alt="Zelybra" className="h-10 w-auto hidden lg:block" />
            </div>
            <span className="text-2xl lg:text-3xl font-bold tracking-tight text-white drop-shadow-sm">Zelybra Vendor</span>
          </div>

          {/* Value Prop */}
          <div className="relative z-10 lg:mb-16 mt-6 lg:mt-0 w-full max-w-sm lg:max-w-md mx-auto lg:mx-0">
            <div className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 mb-6 backdrop-blur-sm">
              <LayoutDashboard size={14} className="text-pink-400" />
              <span className="text-xs font-medium text-pink-100">Portal v2.0 Live</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.15] tracking-tight mb-2 lg:mb-5">
              Manage your <br className="hidden lg:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 lg:inline block">wedding business</span>
              <span className="hidden lg:inline"><br/></span> <span className="lg:inline block mt-1 lg:mt-0">like a pro.</span>
            </h1>
            <p className="hidden lg:block text-lg text-slate-400 max-w-md leading-relaxed">
              Access powerful tools to handle bookings, update listings, and analyze your performance on Zelybra.
            </p>
          </div>
          
          {/* Decorative Grid */}
          <div className="absolute bottom-0 left-0 right-0 h-40 lg:h-64 bg-gradient-to-t from-slate-900 to-transparent z-0 pointer-events-none" />
          <div className="absolute inset-0 bg-[url('/assets/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-10 lg:opacity-5 z-0" />
        </div>

        {/* Form Bottom Card / Right Panel */}
        <div className="w-full lg:w-1/2 flex items-start lg:items-center justify-center flex-1 bg-transparent lg:bg-gray-50/50 p-0 lg:p-16 relative z-20 -mt-[8dvh] lg:mt-0">
          <div className="w-full bg-white rounded-t-[32px] lg:rounded-none lg:bg-transparent shadow-[0_-16px_40px_rgba(0,0,0,0.2)] lg:shadow-none p-6 sm:p-12 lg:p-0 min-h-[60dvh] lg:min-h-0 flex flex-col max-w-none lg:max-w-sm mx-auto relative lg:static">
            
            {/* Mobile Handle & Back Button */}
            <div className="w-full flex items-center justify-between mb-8 lg:hidden mt-2">
              <button 
                onClick={() => setShowMobileLogin(false)}
                className="p-2 -ml-2 text-gray-400 hover:text-gray-900 transition-colors"
                type="button"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <div className="w-12 h-1.5 bg-gray-200 rounded-full" />
              <div className="w-10" /> {/* Spacer for centering the handle */}
            </div>

            <div className="mb-8 text-center lg:text-left">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight mb-2">Welcome back</h2>
              <p className="text-gray-500 text-sm">Sign in to your Vendor Portal to continue.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 flex-1 lg:flex-none">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="you@yourbusiness.com"
                  className="w-full px-4 py-3.5 lg:py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all text-[15px] lg:text-sm shadow-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <Link href="#" className="text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors">
                    Forgot?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="w-full px-4 py-3.5 lg:py-3 pr-12 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all text-[15px] lg:text-sm shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 text-red-600 text-[13.5px] lg:text-sm px-4 py-3.5 rounded-xl animate-in slide-in-from-bottom-2 fade-in duration-200">
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="flex-1 font-medium">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full relative group overflow-hidden bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium py-3.5 lg:py-3 px-4 rounded-xl shadow-[0_4px_14px_0_rgba(168,85,247,0.39)] hover:shadow-[0_6px_20px_rgba(168,85,247,0.23)] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none transition-all duration-200 flex items-center justify-center gap-2 mt-2"
              >
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span className="relative z-10">Sign in to dashboard</span>
                    <ArrowRight size={18} className="relative z-10 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center pb-6 lg:pb-0">
              <p className="text-sm text-gray-500">
                New to Zelybra?{' '}
                <Link href="/vendor/signup" className="font-semibold text-purple-600 hover:text-purple-700 transition-colors">
                  Apply as a Vendor
                </Link>
              </p>
            </div>

            <div className="mt-auto text-center border-t border-gray-100 pt-6 lg:hidden mb-2">
              <p className="text-xs text-gray-400">
                Are you a customer?{' '}
                <Link href="/" className="hover:text-gray-600 underline underline-offset-2 transition-colors">
                  Back to main site
                </Link>
              </p>
            </div>
          </div>
        </div>
        
        {/* Desktop footer absolute link */}
        <div className="hidden lg:block absolute bottom-6 right-8 z-10">
          <p className="text-xs text-gray-400">
            Not a vendor?{' '}
            <Link href="/" className="hover:text-gray-600 underline underline-offset-2 transition-colors">
              Return to main site
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
