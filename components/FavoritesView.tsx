
import React from 'react';
import { MOCK_VENDORS } from '../constants';
import { Star, MapPin, Heart, ArrowRight, Trash2, Check, Columns } from 'lucide-react';

interface FavoritesViewProps {
  favoriteIds: string[];
  onVendorSelect: (id: string) => void;
  onRemoveFavorite: (id: string) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onOpenCompare: () => void;
}

const FavoritesView: React.FC<FavoritesViewProps> = ({
  favoriteIds,
  onVendorSelect,
  onRemoveFavorite,
  compareIds,
  onToggleCompare,
  onOpenCompare
}) => {
  const favoriteVendors = MOCK_VENDORS.filter(v => favoriteIds.includes(v.id));

  return (
    <div className="min-h-[60vh] bg-stone-25">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-stone-900 mb-2">
            Saved Vendors
          </h1>
          <p className="text-stone-500">
            {favoriteIds.length} {favoriteIds.length === 1 ? 'vendor' : 'vendors'} saved
          </p>
        </div>

        {favoriteVendors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-24">
            {favoriteVendors.map(vendor => {
              const isComparing = compareIds.includes(vendor.id);
              return (
                <div
                  key={vendor.id}
                  className={`bg-white rounded-2xl overflow-hidden border transition-all group ${isComparing
                      ? 'border-pink-500 shadow-lg ring-2 ring-pink-100'
                      : 'border-stone-100 hover:border-stone-200 hover:shadow-medium'
                    }`}
                >
                  {/* Image */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={vendor.image}
                      alt={vendor.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Compare checkbox */}
                    <button
                      onClick={() => onToggleCompare(vendor.id)}
                      className={`absolute top-3 left-3 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isComparing
                          ? 'bg-pink-600 text-white'
                          : 'bg-white/80 backdrop-blur-sm text-stone-400 hover:text-pink-600'
                        }`}
                    >
                      <Check size={14} strokeWidth={2.5} />
                    </button>

                    {/* Remove button */}
                    <button
                      onClick={() => onRemoveFavorite(vendor.id)}
                      className="absolute top-3 right-3 p-2 rounded-lg bg-white/80 backdrop-blur-sm text-stone-400 hover:text-pink-600 transition-colors"
                      title="Remove from favorites"
                    >
                      <Trash2 size={14} />
                    </button>

                    {/* Rating */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-medium text-stone-800">
                      <Star size={10} className="text-amber-400 fill-amber-400" />
                      {vendor.rating}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="font-semibold text-stone-900 mb-1 group-hover:text-pink-600 transition-colors">
                      {vendor.name}
                    </h3>
                    <div className="flex items-center text-stone-400 text-xs mb-4">
                      <MapPin size={12} className="mr-1 text-pink-500" /> {vendor.city}
                    </div>

                    <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-stone-400">From</div>
                        <div className="font-semibold text-stone-800 text-sm">{vendor.price.split(' per')[0]}</div>
                      </div>
                      <button
                        onClick={() => onVendorSelect(vendor.id)}
                        className="flex items-center gap-1 text-pink-600 font-medium text-sm hover:gap-1.5 transition-all"
                      >
                        View <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-stone-200">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 rounded-full mb-6">
              <Heart size={28} className="text-pink-300" />
            </div>
            <h2 className="text-xl font-semibold text-stone-900 mb-2">No favorites yet</h2>
            <p className="text-stone-500 max-w-sm mx-auto text-sm mb-6">
              Start exploring vendors and save your favorites here.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-stone-950 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-pink-600 transition-all"
            >
              Explore Vendors
            </button>
          </div>
        )}

        {/* Compare Bar */}
        {compareIds.length > 0 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-lg px-4">
            <div className="bg-stone-950 backdrop-blur-xl border border-stone-800 p-4 rounded-2xl shadow-2xl flex items-center justify-between">
              <div className="flex items-center gap-3 ml-2">
                <div className="w-9 h-9 rounded-xl bg-pink-600 flex items-center justify-center text-white font-bold">
                  {compareIds.length}
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">Compare</div>
                  <div className="text-white/40 text-xs">Select 2-4 vendors</div>
                </div>
              </div>

              <button
                disabled={compareIds.length < 2}
                onClick={onOpenCompare}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${compareIds.length >= 2
                    ? 'bg-pink-600 text-white hover:bg-pink-700'
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                  }`}
              >
                <Columns size={14} /> Compare Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoritesView;
