
import React from 'react';
import { Star, ArrowRight } from 'lucide-react';
import { SearchFilters } from '../types';

interface FeaturedExperiencesProps {
    onExperienceSelect: (filters: Partial<SearchFilters>) => void;
}

const FeaturedExperiences: React.FC<FeaturedExperiencesProps> = ({ onExperienceSelect }) => {
    const experiences = [
        {
            id: 1,
            title: 'Dream Weddings',
            description: 'Create magical moments with top venues & vendors',
            image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
            category: 'Wedding',
            rating: 4.9,
        },
        {
            id: 2,
            title: 'Birthday Celebrations',
            description: 'Unforgettable parties for all ages',
            image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=600&q=80',
            category: 'Birthday',
            rating: 4.8,
        },
        {
            id: 3,
            title: 'Corporate Events',
            description: 'Professional events that leave impressions',
            image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80',
            category: 'Corporate',
            rating: 4.7,
        },
        {
            id: 4,
            title: 'Intimate Gatherings',
            description: 'Cozy celebrations with loved ones',
            image: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=600&q=80',
            category: 'Private Party',
            rating: 4.9,
        },
    ];

    return (
        <section className="py-6 md:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-4 md:mb-10">
                <div>
                    <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-stone-800">Featured Experiences</h2>
                    <p className="text-stone-500 mt-1 md:mt-2 text-sm md:text-base">Handpicked celebrations curated by our experts</p>
                </div>
                <button className="hidden md:flex items-center gap-2 text-fuchsia-600 font-medium hover:text-fuchsia-700 transition">
                    View All <ArrowRight size={18} />
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {experiences.map((exp) => (
                    <div
                        key={exp.id}
                        onClick={() => onExperienceSelect({ category: exp.category })}
                        className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-stone-100 hover:shadow-xl hover:shadow-stone-200/50 transition-all duration-300 hover:-translate-y-1"
                    >
                        <div className="relative h-48 overflow-hidden">
                            <img
                                src={exp.image}
                                alt={exp.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 flex items-center gap-1">
                                <Star size={14} className="text-amber-400 fill-amber-400" />
                                <span className="text-xs font-semibold text-stone-700">{exp.rating}</span>
                            </div>
                        </div>
                        <div className="p-5">
                            <h3 className="font-semibold text-stone-800 group-hover:text-fuchsia-600 transition-colors">
                                {exp.title}
                            </h3>
                            <p className="text-sm text-stone-500 mt-1">{exp.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default FeaturedExperiences;
