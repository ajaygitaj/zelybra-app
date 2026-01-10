
import React from 'react';
import { Page } from '../types';
import { Home, Search, Heart, User, ShoppingBag } from 'lucide-react';

interface BottomNavProps {
  current: Page;
  setPage: (page: Page) => void;
  favoritesCount: number;
  bookingsCount: number;
  hasUser: boolean;
}

const BottomNav: React.FC<BottomNavProps> = ({ current, setPage, favoritesCount, bookingsCount, hasUser }) => {
  const navItems = [
    { label: 'Home', icon: Home, page: Page.Home },
    { label: 'Search', icon: Search, page: Page.Vendors },
    { label: 'Saves', icon: Heart, page: Page.Favorites },
    { label: 'Bookings', icon: ShoppingBag, page: Page.Bookings },
    { label: hasUser ? 'Profile' : 'Sign In', icon: User, page: Page.Profile },
  ];

  return (
    <div className="lg:hidden fixed bottom-5 left-0 right-0 z-[60] px-4 pointer-events-none">
      <div className="max-w-sm mx-auto bg-white/90 backdrop-blur-xl border border-stone-200 shadow-elevated rounded-2xl p-1.5 flex items-center justify-around pointer-events-auto">
        {navItems.map((item) => {
          const isActive = current === item.page || (item.page === Page.Vendors && current === Page.VendorDetail);
          const Icon = item.icon;

          return (
            <button
              key={item.page}
              onClick={() => setPage(item.page)}
              className="relative flex flex-col items-center justify-center py-1.5 px-3 transition-all active:scale-95"
            >
              <div className={`mb-0.5 p-2 rounded-xl transition-all ${isActive ? 'bg-pink-600 text-white shadow-md' : 'text-stone-400'}`}>
                <Icon size={16} strokeWidth={isActive ? 2 : 1.5} />
              </div>
              <span className={`text-[9px] font-medium transition-colors ${isActive ? 'text-pink-600' : 'text-stone-400'}`}>
                {item.label}
              </span>

              {item.page === Page.Favorites && favoritesCount > 0 && !isActive && (
                <span className="absolute top-0.5 right-1 bg-pink-600 text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}

              {item.page === Page.Bookings && bookingsCount > 0 && !isActive && (
                <span className="absolute top-0.5 right-1 bg-stone-900 text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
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
