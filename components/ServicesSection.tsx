
import React from 'react';
import { UserCheck, Lock, Palette, Gift, ArrowRight } from 'lucide-react';

const ServicesSection: React.FC = () => {
  const services = [
    {
      title: "Personal Wedding Manager",
      tagline: "DEDICATED EXPERTISE",
      desc: "A dedicated professional to handle negotiations, vendor coordination, and budget management.",
      icon: UserCheck
    },
    {
      title: "Verified Venue Booking",
      tagline: "BEST PRICE GUARANTEE",
      desc: "Lock in lowest industry rates with guaranteed availability and site visit support.",
      icon: Lock
    },
    {
      title: "At-Home Bridal Studio",
      tagline: "STRESS-FREE BEAUTY",
      desc: "Handpicked premium artists for makeup and styling in the comfort of your home.",
      icon: Palette
    },
    {
      title: "Privilege Rewards Club",
      tagline: "EXCLUSIVE SAVINGS",
      desc: "Premium members save an average of ₹1.4L through exclusive brand partner discounts.",
      icon: Gift
    }
  ];

  return (
    <section
      className="py-24 overflow-hidden"
      style={{ backgroundColor: '#0E1628' }}
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          {/* Eyebrow - Accent color */}
          <div
            className="text-xs font-bold uppercase tracking-[0.2em] mb-4"
            style={{ color: '#E93B8C' }}
          >
            How We Help You Win
          </div>

          {/* Main Heading - High contrast */}
          <h2
            className="text-4xl md:text-5xl font-display font-bold mb-4"
            style={{ color: '#F8FAFF' }}
          >
            Elite Planning Services
          </h2>

          {/* Subheading - Body text color */}
          <p
            className="max-w-xl mx-auto italic"
            style={{ color: '#C7D2E5' }}
          >
            "ZelyBra doesn't just list vendors; we manage outcomes."
          </p>
        </div>

        {/* Service Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, idx) => (
            <div
              key={idx}
              className="p-8 rounded-3xl transition-all duration-300 hover:translate-y-[-4px] group"
              style={{
                backgroundColor: '#141F36',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.25)'
              }}
            >
              {/* Icon Container */}
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6"
                style={{ backgroundColor: 'rgba(233, 59, 140, 0.12)' }}
              >
                <service.icon
                  size={24}
                  strokeWidth={1.5}
                  style={{ color: '#E93B8C' }}
                />
              </div>

              {/* Tagline - Muted */}
              <div
                className="text-[10px] font-semibold uppercase tracking-widest mb-3"
                style={{ color: '#9AA6BF' }}
              >
                {service.tagline}
              </div>

              {/* Card Title - White */}
              <h3
                className="text-xl font-display font-bold mb-3 leading-tight"
                style={{ color: '#FFFFFF' }}
              >
                {service.title}
              </h3>

              {/* Description - Body text */}
              <p
                className="text-sm leading-relaxed mb-6"
                style={{ color: '#C7D2E5' }}
              >
                {service.desc}
              </p>

              {/* CTA - High visibility */}
              <button
                className="group/cta flex items-center gap-2 text-xs font-semibold uppercase tracking-wider transition-all"
                style={{ color: '#F8FAFF' }}
              >
                <span
                  className="pb-1 transition-all group-hover/cta:pb-0.5"
                  style={{
                    borderBottom: '2px solid #E93B8C'
                  }}
                >
                  Learn More
                </span>
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover/cta:translate-x-1"
                  style={{ color: '#E93B8C' }}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
