
import React, { useState } from 'react';
import { Page, User as UserType } from '../types';
import { Menu, X, Heart, User, ShoppingBag } from 'lucide-react';

interface NavbarProps {
  current: Page;
  setPage: (page: Page) => void;
  favoritesCount: number;
  bookingsCount: number;
  user: UserType | null;
  onAuthClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ current, setPage, favoritesCount, bookingsCount, user, onAuthClick }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { label: 'Home', page: Page.Home },
    { label: 'Vendors', page: Page.Vendors },
    { label: 'Planning', page: Page.Planning },
    { label: 'Inspiration', page: Page.Inspiration },
    { label: 'Services', page: Page.Services },
  ];

  return (
    <nav className="bg-white/80 backdrop-blur-xl border-b border-stone-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 md:h-18 items-center">
          {/* Logo */}
          <div
            className="flex-shrink-0 flex items-center cursor-pointer group gap-2"
            onClick={() => setPage(Page.Home)}
          >
            <img
              src="/assets/logo.jpg"
              alt="Zelybra"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <span className="text-xl font-display font-bold tracking-tight text-stone-950 group-hover:text-pink-600 transition-colors">
              Zelybra
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.page}
                onClick={() => setPage(link.page)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${current === link.page
                  ? 'text-pink-600 bg-pink-50'
                  : 'text-stone-600 hover:text-stone-800 hover:bg-stone-50'
                  }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Right Section */}
          <div className="hidden md:flex items-center gap-2">
            {/* Favorites */}
            <button
              onClick={() => setPage(Page.Favorites)}
              className={`relative p-2.5 rounded-xl transition-all duration-200 ${current === Page.Favorites
                ? 'bg-pink-50 text-pink-600'
                : 'text-stone-500 hover:bg-stone-100 hover:text-stone-700'
                }`}
              title="Favorites"
            >
              <Heart size={20} fill={current === Page.Favorites ? "currentColor" : "none"} strokeWidth={1.5} />
              {favoritesCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-pink-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}
            </button>

            {user ? (
              <>
                {/* Bookings */}
                <button
                  onClick={() => setPage(Page.Bookings)}
                  className={`relative p-2.5 rounded-xl transition-all duration-200 ${current === Page.Bookings
                    ? 'bg-stone-100 text-stone-800'
                    : 'text-stone-500 hover:bg-stone-100 hover:text-stone-700'
                    }`}
                  title="My Bookings"
                >
                  <ShoppingBag size={20} strokeWidth={1.5} />
                  {bookingsCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-stone-900 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {bookingsCount}
                    </span>
                  )}
                </button>

                {/* Divider */}
                <div className="w-px h-6 bg-stone-200 mx-1" />

                {/* Profile */}
                <button
                  onClick={() => setPage(Page.Profile)}
                  className="flex items-center gap-3 pl-2 pr-4 py-1.5 rounded-xl hover:bg-stone-50 transition-all border border-transparent hover:border-stone-100 group"
                >
                  <img
                    src={user.avatar}
                    className="w-8 h-8 rounded-lg object-cover"
                    alt={user.name}
                  />
                  <span className="text-sm font-medium text-stone-700 group-hover:text-stone-800">
                    {user.name.split(' ')[0]}
                  </span>
                </button>
              </>
            ) : (
              <button
                onClick={onAuthClick}
                className="flex items-center gap-2 bg-stone-950 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-pink-600 transition-all duration-300 hover:shadow-lg hover:shadow-pink-200/50"
              >
                Sign In
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-3">
            <button
              onClick={() => setPage(Page.Favorites)}
              className={`relative p-2 ${current === Page.Favorites ? 'text-pink-600' : 'text-stone-500'}`}
            >
              <Heart size={20} fill={current === Page.Favorites ? "currentColor" : "none"} strokeWidth={1.5} />
              {favoritesCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-pink-600 text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-stone-500 hover:text-stone-800 transition-colors"
            >
              {isOpen ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-stone-100">
          <div className="px-4 pt-4 pb-6 space-y-1">
            {user && (
              <div className="flex items-center gap-3 p-3 mb-4 bg-stone-50 rounded-xl">
                <img src={user.avatar} className="w-10 h-10 rounded-lg object-cover" alt={user.name} />
                <div className="flex-grow">
                  <div className="font-semibold text-stone-800">{user.name}</div>
                  <div className="text-xs text-stone-500">{user.email || user.phone}</div>
                </div>
                <button
                  onClick={() => { setPage(Page.Bookings); setIsOpen(false); }}
                  className="p-2 text-stone-400 hover:text-stone-700"
                >
                  <ShoppingBag size={18} strokeWidth={1.5} />
                </button>
              </div>
            )}
            {navLinks.map((link) => (
              <button
                key={link.page}
                onClick={() => { setPage(link.page); setIsOpen(false); }}
                className={`block w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${current === link.page
                  ? 'text-pink-600 bg-pink-50'
                  : 'text-stone-600 hover:bg-stone-50'
                  }`}
              >
                {link.label}
              </button>
            ))}
            {!user && (
              <button
                onClick={() => { onAuthClick(); setIsOpen(false); }}
                className="w-full mt-4 bg-stone-950 text-white py-3 rounded-xl text-sm font-semibold hover:bg-pink-600 transition-colors"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
