
import React from 'react';
import { Shield, Clock, Sparkles, HeartHandshake } from 'lucide-react';

const IntentReinforcementStrip: React.FC = () => {
    const benefits = [
        {
            icon: <Shield size={20} />,
            title: 'Verified Vendors',
            description: 'Every vendor is background-checked',
        },
        {
            icon: <Clock size={20} />,
            title: 'Save 40+ Hours',
            description: 'Skip the endless research',
        },
        {
            icon: <Sparkles size={20} />,
            title: 'Curated Matches',
            description: 'AI-powered recommendations',
        },
        {
            icon: <HeartHandshake size={20} />,
            title: 'Dedicated Support',
            description: 'Expert planners by your side',
        },
    ];

    return (
        <section className="bg-gradient-to-r from-pink-50 to-pink-50/50 py-4 md:py-8 border-y border-pink-100/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-8">
                    {benefits.map((benefit, idx) => (
                        <div key={idx} className="flex items-start gap-2 md:gap-3">
                            <div className="flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center text-white">
                                {React.cloneElement(benefit.icon as React.ReactElement<{ size?: number }>, { size: 16 })}
                            </div>
                            <div className="min-w-0">
                                <h4 className="font-semibold text-stone-800 text-xs md:text-sm leading-tight">{benefit.title}</h4>
                                <p className="text-[10px] md:text-xs text-stone-500 mt-0.5 leading-tight hidden md:block">{benefit.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default IntentReinforcementStrip;

