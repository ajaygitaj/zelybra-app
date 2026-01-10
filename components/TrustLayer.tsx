
import React from 'react';
import { Phone, IndianRupee, Clock } from 'lucide-react';

const TrustLayer: React.FC = () => {
    const pillars = [
        {
            icon: Phone,
            title: "No cold calls. No vendor chasing.",
            subtitle: "Verified partners only",
            desc: "Every vendor passes our 12-point verification. They respond within 24 hours, or we follow up for you."
        },
        {
            icon: IndianRupee,
            title: "See real prices before you commit.",
            subtitle: "Transparent pricing",
            desc: "No hidden fees, no surprises. Compare actual market rates from real bookings in your city."
        },
        {
            icon: Clock,
            title: "Decisions in minutes, not weeks.",
            subtitle: "Guided planning",
            desc: "Smart recommendations based on your preferences. We simplify 100+ vendor options into your top 5."
        }
    ];

    return (
        <section className="py-20 bg-white">
            <div className="max-w-6xl mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="text-xs font-semibold tracking-wide uppercase text-pink-600 mb-3 block">
                        The Zelybra Standard
                    </span>
                    <h2 className="font-display text-3xl md:text-4xl font-bold text-stone-950 mb-4">
                        Planning made effortless
                    </h2>
                    <p className="text-stone-500 max-w-xl mx-auto">
                        We handle the hard parts so you can focus on celebrating.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {pillars.map((p, i) => (
                        <div key={i} className="group p-8 rounded-3xl bg-stone-50 hover:bg-gradient-to-br hover:from-pink-950 hover:to-pink-800 transition-all duration-500">
                            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-pink-600 mb-6 group-hover:bg-white/10 group-hover:text-white transition-all duration-300 shadow-sm">
                                <p.icon size={24} strokeWidth={1.5} />
                            </div>
                            <h3 className="text-lg font-bold text-stone-800 group-hover:text-white mb-1 transition-colors duration-300">
                                {p.title}
                            </h3>
                            <div className="text-xs font-medium uppercase tracking-wider text-pink-600 group-hover:text-pink-300 mb-3 transition-colors duration-300">
                                {p.subtitle}
                            </div>
                            <p className="text-stone-500 text-sm leading-relaxed group-hover:text-white/70 transition-colors duration-300">
                                {p.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TrustLayer;

