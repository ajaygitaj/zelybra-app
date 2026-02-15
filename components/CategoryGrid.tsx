
import React from 'react';
import { SERVICE_CATEGORIES } from '../constants';
import { ArrowRight } from 'lucide-react';

interface CategoryGridProps {
  onCategorySelect: (category: string) => void;
}

const CategoryGrid: React.FC<CategoryGridProps> = ({ onCategorySelect }) => {
  return (
    <section className="py-8 md:py-20 bg-stone-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-6 md:mb-12">
          <span className="text-xs font-semibold tracking-wide uppercase text-pink-600 mb-2 md:mb-3 block">
            Browse by Category
          </span>
          <h2 className="font-display text-2xl md:text-3xl lg:text-4xl font-bold text-stone-950 mb-2 md:mb-4">
            Find the Perfect Vendors
          </h2>
          <p className="text-stone-500 max-w-xl mx-auto text-sm md:text-base">
            From venues to photographers, discover verified professionals for every need.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {SERVICE_CATEGORIES.slice(0, 8).map((category, idx) => (
            <button
              key={idx}
              onClick={() => onCategorySelect(category.value)}
              className="group relative overflow-hidden rounded-2xl aspect-[4/3] bg-stone-200"
            >
              <img
                src={category.image}
                alt={category.value}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="font-semibold text-white text-sm md:text-base group-hover:text-pink-300 transition-colors">
                  {category.value}
                </h3>
              </div>

              {/* Hover indicator */}
              <div className="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowRight size={14} className="text-white" />
              </div>
            </button>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-6 md:mt-10">
          <button
            onClick={() => onCategorySelect('')}
            className="inline-flex items-center gap-2 text-stone-600 hover:text-pink-600 font-medium text-sm transition-colors"
          >
            View All Categories
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
