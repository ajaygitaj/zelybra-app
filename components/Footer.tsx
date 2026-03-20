
import React from 'react';
import { Instagram, Linkedin, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-stone-950 text-white pt-8 md:pt-16 pb-6 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile: Compact 2-column layout, Desktop: 4-column */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-12 mb-6 md:mb-12">
          {/* Brand - Full width on mobile */}
          <div className="col-span-2 lg:col-span-1 space-y-3 md:space-y-5">
            <div className="flex items-center gap-1.5">
              <img
                src="/assets/logo.png"
                alt="Zelybra"
                className="h-10 w-auto md:h-12 w-auto object-contain"
              />
              <span className="text-xl md:text-2xl font-display font-bold text-white">Zelybra</span>
            </div>
            <p className="text-white/50 text-xs md:text-sm leading-relaxed hidden md:block">
              India's trusted celebration planning platform. From birthdays to weddings, we connect you with verified vendors.
            </p>
            <div className="flex gap-2 md:gap-3">
              <a href="#" className="w-8 h-8 md:w-9 md:h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-pink-600 transition-colors">
                <Instagram size={14} />
              </a>
              <a href="#" className="w-8 h-8 md:w-9 md:h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-pink-600 transition-colors">
                <Twitter size={14} />
              </a>
              <a href="#" className="w-8 h-8 md:w-9 md:h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-pink-600 transition-colors">
                <Linkedin size={14} />
              </a>
            </div>
          </div>

          {/* For Clients */}
          <div>
            <h4 className="font-semibold text-white text-xs md:text-sm mb-3 md:mb-5">For Clients</h4>
            <ul className="space-y-2 md:space-y-3 text-xs md:text-sm text-white/50">
              <li><a href="#" className="hover:text-white transition-colors">Browse Vendors</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Inspiration</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Planning Tools</a></li>
              <li className="hidden md:block"><a href="#" className="hover:text-white transition-colors">Concierge Service</a></li>
            </ul>
          </div>

          {/* For Vendors */}
          <div>
            <h4 className="font-semibold text-white text-xs md:text-sm mb-3 md:mb-5">For Vendors</h4>
            <ul className="space-y-2 md:space-y-3 text-xs md:text-sm text-white/50">
              <li><a href="/vendor/signup" className="hover:text-white transition-colors">Join as Vendor</a></li>
              <li><a href="/vendor/dashboard" className="hover:text-white transition-colors">Dashboard</a></li>
              <li className="hidden md:block"><a href="/vendor/login" className="hover:text-white transition-colors">Vendor Login</a></li>
              <li className="hidden md:block"><a href="#" className="hover:text-white transition-colors">Partner Support</a></li>
            </ul>
          </div>

          {/* Newsletter - Hidden on mobile */}
          <div className="hidden lg:block bg-white/5 p-5 rounded-xl">
            <h4 className="font-semibold text-white text-sm mb-2">Stay Updated</h4>
            <p className="text-white/40 text-xs mb-4">Get inspiration and planning tips in your inbox.</p>
            <form className="flex gap-2">
              <input
                type="email"
                placeholder="Email"
                className="flex-grow bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-pink-500 placeholder:text-white/30"
              />
              <button className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg font-semibold text-xs transition-colors">
                Join
              </button>
            </form>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-4 md:pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-3 md:gap-4 text-[10px] md:text-xs text-white/40">
          <p>© 2024 Zelybra. All rights reserved.</p>
          <div className="flex gap-4 md:gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
