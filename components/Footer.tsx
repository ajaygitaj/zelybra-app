
import React from 'react';
import { Instagram, Linkedin, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-stone-950 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <img
                src="/assets/logo.jpg"
                alt="Zelybra"
                className="h-10 w-10 rounded-xl object-cover"
              />
              <span className="text-2xl font-display font-bold">Zelybra</span>
            </div>
            <p className="text-white/50 text-sm leading-relaxed">
              India's trusted celebration planning platform. From birthdays to weddings, we connect you with verified vendors.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-pink-600 transition-colors">
                <Instagram size={16} />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-pink-600 transition-colors">
                <Twitter size={16} />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-pink-600 transition-colors">
                <Linkedin size={16} />
              </a>
            </div>
          </div>

          {/* For Clients */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-5">For Clients</h4>
            <ul className="space-y-3 text-sm text-white/50">
              <li><a href="#" className="hover:text-white transition-colors">Browse Vendors</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Inspiration Gallery</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Planning Tools</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Concierge Service</a></li>
            </ul>
          </div>

          {/* For Vendors */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-5">For Vendors</h4>
            <ul className="space-y-3 text-sm text-white/50">
              <li><a href="#" className="hover:text-white transition-colors">Join as Vendor</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Vendor Dashboard</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Success Stories</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Partner Support</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="bg-white/5 p-5 rounded-xl">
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
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/40">
          <p>© 2024 Zelybra. All rights reserved.</p>
          <div className="flex gap-6">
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
