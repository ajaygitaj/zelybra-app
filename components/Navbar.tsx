
import React, { useState } from 'react';
import { Page, User as UserType } from '../types';
import { Menu, X, Heart, ShoppingBag, MapPin, ChevronDown, MessageCircle, User } from 'lucide-react';

interface NavbarProps {
  current: Page;
  setPage: (page: Page) => void;
  favoritesCount: number;
  bookingsCount: number;
  user: UserType | null;
  onAuthClick: () => void;
  selectedCity?: string | null;
  onChangeCity?: () => void;
  unreadMessagesCount?: number;
}

const Navbar: React.FC<NavbarProps> = ({ current, setPage, favoritesCount, bookingsCount, user, onAuthClick, selectedCity, onChangeCity, unreadMessagesCount = 0 }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { label: 'Home', page: Page.Home, badge: 0 },
    { label: 'Vendors', page: Page.Vendors, badge: 0 },
    { label: 'Planning', page: Page.Planning, badge: 0 },
    { label: 'Stories', page: Page.Inspiration, badge: 0 },
    { label: 'Live Events', page: Page.LiveEvents, badge: 0 },
    { label: 'Messages', page: Page.Messaging, badge: unreadMessagesCount },
  ];

  return (
    <nav className="bg-white/80 backdrop-blur-xl border-b border-stone-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 md:h-18 items-center">
          {/* Logo */}
          <div
            className="flex-shrink-0 flex items-center cursor-pointer group"
            onClick={() => setPage(Page.Home)}
          >
            <img
              src="/assets/logo.png"
              alt="Zelybra"
              className="h-14 w-auto object-contain"
            />
            <span className="text-2xl font-display font-bold tracking-tight text-stone-950 group-hover:text-pink-600 transition-colors -ml-1 -mt-0.5">
              Zelybra
            </span>
          </div>

          {/* City Selector */}
          <button
            onClick={onChangeCity}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 hover:border-pink-300 text-stone-600 hover:text-pink-600 text-sm font-medium transition-all"
          >
            <MapPin size={13} className={selectedCity ? 'text-pink-500' : 'text-stone-400'} />
            {selectedCity ?? 'Select City'}
            <ChevronDown size={12} className="text-stone-400" />
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.filter(l => l.page !== Page.Messaging).map((link) => (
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

                {/* Messages */}
                <button
                  onClick={() => setPage(Page.Messaging)}
                  className="relative p-2.5 rounded-xl transition-all duration-200 text-stone-500 hover:bg-stone-100 hover:text-stone-700"
                  title="Messages"
                >
                  <MessageCircle size={20} strokeWidth={1.5} />
                  {unreadMessagesCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-pink-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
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
          <div className="md:hidden flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <button
                  onClick={() => setPage(Page.Bookings)}
                  className={`relative p-1.5 sm:p-2 ${current === Page.Bookings ? 'text-pink-600' : 'text-stone-500'}`}
                >
                  <ShoppingBag size={20} strokeWidth={1.5} />
                  {bookingsCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-stone-900 text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                      {bookingsCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setPage(Page.Profile)}
                  className={`relative flex items-center justify-center p-0.5 rounded-full ${current === Page.Profile ? 'ring-2 ring-pink-500' : 'ring-1 ring-stone-200'}`}
                >
                  <img src={user.avatar} className="w-6 h-6 rounded-full object-cover" alt={user.name} />
                </button>
              </>
            ) : (
                <button
                  onClick={onAuthClick}
                  className="p-1.5 sm:p-2 text-stone-500 hover:text-stone-800"
                >
                  <User size={20} strokeWidth={1.5} />
                </button>
            )}
            
            <button
              onClick={() => setPage(Page.Favorites)}
              className={`relative p-1.5 sm:p-2 ${current === Page.Favorites ? 'text-pink-600' : 'text-stone-500'}`}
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
              className="relative p-2 text-stone-500 hover:text-stone-800 transition-colors"
            >
              {isOpen ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
              {!isOpen && unreadMessagesCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-pink-600 border-2 border-white" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-stone-100">
          <div className="px-4 pt-4 pb-6 space-y-1">
            {/* City selector */}
            <button
              onClick={() => { onChangeCity?.(); setIsOpen(false); }}
              className="flex items-center gap-2 w-full px-4 py-3 text-sm text-stone-600 hover:bg-stone-50 rounded-xl mb-1"
            >
              <MapPin size={15} className="text-pink-500" />
              <span>{selectedCity ?? 'Select City'}</span>
              <span className="ml-auto text-xs text-pink-600 font-medium">{selectedCity ? 'Change' : 'Set'}</span>
            </button>

            {user && (
              <div className="flex items-center gap-3 p-3 mb-4 bg-stone-50 rounded-xl">
                <img src={user.avatar} className="w-10 h-10 rounded-lg object-cover" alt={user.name} />
                <div className="flex-grow">
                  <div className="font-semibold text-stone-800">{user.name}</div>
                  <div className="text-xs text-stone-500">{user.email || user.phone}</div>
                </div>
              </div>
            )}
            {navLinks.map((link) => (
              <button
                key={link.page}
                onClick={() => { setPage(link.page); setIsOpen(false); }}
                className={`flex items-center w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${current === link.page
                  ? 'text-pink-600 bg-pink-50'
                  : 'text-stone-600 hover:bg-stone-50'
                  }`}
              >
                {link.label}
                {link.badge > 0 && (
                  <span className="ml-auto w-5 h-5 rounded-full bg-pink-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {link.badge > 9 ? '9+' : link.badge}
                  </span>
                )}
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
