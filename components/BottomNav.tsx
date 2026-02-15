
import React, { useState, useEffect, useRef } from 'react';
import { Page } from '../types';
import { Home, Search, Sparkles, User, ShoppingBag } from 'lucide-react';

interface BottomNavProps {
  current: Page;
  setPage: (page: Page) => void;
  favoritesCount: number;
  bookingsCount: number;
  hasUser: boolean;
}

const BottomNav: React.FC<BottomNavProps> = ({ current, setPage, favoritesCount, bookingsCount, hasUser }) => {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const scrollThreshold = 10; // Minimum scroll distance to trigger hide/show

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDiff = currentScrollY - lastScrollY.current;

      // Only trigger if scroll exceeds threshold
      if (Math.abs(scrollDiff) < scrollThreshold) return;

      // At the very top, always show
      if (currentScrollY < 50) {
        setIsVisible(true);
      }
      // Scrolling down - hide
      else if (scrollDiff > 0) {
        setIsVisible(false);
      }
      // Scrolling up - show
      else {
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Home', icon: Home, page: Page.Home },
    { label: 'Search', icon: Search, page: Page.Vendors },
    { label: 'Planning', icon: Sparkles, page: Page.Onboarding },
    { label: 'Bookings', icon: ShoppingBag, page: Page.Bookings },
    { label: hasUser ? 'Profile' : 'Sign In', icon: User, page: Page.Profile },
  ];

  return (
    <div
      className={`lg:hidden fixed left-0 right-0 z-[60] px-4 pointer-events-none transition-all duration-300 ease-out ${isVisible ? 'bottom-5 opacity-100 translate-y-0' : 'bottom-0 opacity-0 translate-y-full'
        }`}
    >
      <div className="max-w-md mx-auto bg-white border border-stone-200 shadow-2xl rounded-2xl px-2 py-2 flex items-center justify-around pointer-events-auto">
        {navItems.map((item) => {
          const isActive = current === item.page || (item.page === Page.Vendors && current === Page.VendorDetail);
          const Icon = item.icon;

          return (
            <button
              key={item.page}
              onClick={() => setPage(item.page)}
              className="relative flex flex-col items-center justify-center py-2 px-4 min-w-[60px] transition-all active:scale-95"
            >
              <div className={`mb-1 transition-all ${isActive ? 'text-pink-600' : 'text-stone-900'}`}>
                <Icon size={26} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[11px] font-medium transition-colors ${isActive ? 'text-pink-600' : 'text-stone-900'}`}>
                {item.label}
              </span>

              {/* Active indicator dot */}
              {isActive && (
                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-pink-600 rounded-full" />
              )}

              {item.page === Page.Onboarding && !isActive && (
                <span className="absolute top-1 right-2 bg-pink-500 w-2 h-2 rounded-full" />
              )}

              {item.page === Page.Bookings && bookingsCount > 0 && !isActive && (
                <span className="absolute top-1 right-2 bg-pink-600 text-white text-[8px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                  {bookingsCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;
