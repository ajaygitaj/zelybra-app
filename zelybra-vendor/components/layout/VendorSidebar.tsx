'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, CalendarDays, List, User, LogOut, MessageSquare, Calendar, IndianRupee, BarChart2, Camera, Ticket } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/vendor/dashboard', icon: Home },
  { name: 'Bookings', href: '/vendor/bookings', icon: CalendarDays },
  { name: 'Listings', href: '/vendor/listings', icon: List },
  { name: 'Events', href: '/vendor/events', icon: Ticket },
  { name: 'Calendar', href: '/vendor/calendar', icon: Calendar },
  { name: 'Messages', href: '/vendor/messages', icon: MessageSquare },
  { name: 'Financials', href: '/vendor/financials', icon: IndianRupee },
  { name: 'Analytics', href: '/vendor/analytics', icon: BarChart2 },
  { name: 'Portfolio', href: '/vendor/inspiration', icon: Camera },
  { name: 'Profile', href: '/vendor/profile', icon: User },
];

const mobileItems = navItems.filter(i => ['Dashboard', 'Bookings', 'Calendar', 'Messages'].includes(i.name));

export default function VendorSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { setPendingPath(null); }, [pathname]);

  async function handleLogout() {
    await fetch('/api/vendor-auth/sign-out', { method: 'POST', credentials: 'include' });
    router.push('/vendor/login');
    router.refresh();
  }

  function getActive(href: string) {
    const isMatchedPath = pathname === href || pathname.startsWith(href + '/');
    if (!mounted) return isMatchedPath; // SSR-safe: no pendingPath on server
    return pendingPath === href || (pendingPath === null && isMatchedPath);
  }

  function handleClick(href: string) {
    if (!getActive(href)) setPendingPath(href);
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 bg-white border-r border-gray-200/80 z-50 shadow-sm">
        {/* Logo */}
        <div className="flex items-center h-24 px-6 border-b border-gray-100">
          <img src="/assets/logo.png" alt="Zelybra" className="h-12 w-auto object-contain flex-shrink-0" />
          <div className="-ml-1.5 mt-1">
            <Link href="/vendor/dashboard" className="text-2xl font-bold text-pink-600 leading-none block">
              Zelybra
            </Link>
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 mt-1 block">Vendor Portal</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {navItems.map((item) => {
            const active = getActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => handleClick(item.href)}
                className={active
                  ? 'flex items-center px-3 py-2.5 rounded-xl text-sm font-medium bg-pink-50 text-pink-700 shadow-sm transition-all'
                  : 'flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-50 hover:text-stone-900 transition-all'
                }
              >
                <item.icon
                  className={active ? 'mr-3 flex-shrink-0 text-pink-600' : 'mr-3 flex-shrink-0 text-stone-400'}
                  style={{ width: '18px', height: '18px' }}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut className="mr-3 flex-shrink-0" style={{ width: '18px', height: '18px' }} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200/80 z-50 shadow-sm flex items-center justify-between px-4">
        <Link href="/vendor/dashboard" className="flex items-center">
          <img src="/assets/logo.png" alt="Zelybra" className="h-9 w-auto object-contain" />
          <span className="text-xl font-bold text-pink-600 pt-0.5 -ml-1">Zelybra</span>
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-red-500 transition-colors"
        >
          <LogOut style={{ width: '16px', height: '16px' }} />
          Sign out
        </button>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200/80 z-50 shadow-[0_-1px_8px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between px-1 h-16">
          {mobileItems.map((item) => {
            const active = getActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => handleClick(item.href)}
                className={active
                  ? 'flex flex-col items-center justify-center flex-1 h-full gap-1 text-pink-600 transition-colors'
                  : 'flex flex-col items-center justify-center flex-1 h-full gap-1 text-stone-400 transition-colors'
                }
              >
                <item.icon style={{ width: '20px', height: '20px' }} />
                <span className="text-[9px] font-semibold uppercase tracking-wide">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
