
import React, { useState } from 'react';
import { MOCK_VENDORS } from '../constants';
import {
  Star, MapPin, IndianRupee, Users, Check, X,
  ArrowLeft, ShoppingBag, ShieldCheck, Award, Sparkles, Info
} from 'lucide-react';

interface ComparisonViewProps {
  compareIds: string[];
  onBack: () => void;
  onVendorSelect: (id: string) => void;
  onRemove: (id: string) => void;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({
  compareIds, onBack, onVendorSelect, onRemove
}) => {
  const [highlightDifferences, setHighlightDifferences] = useState(false);
  const selectedVendors = MOCK_VENDORS.filter(v => compareIds.includes(v.id));

  if (selectedVendors.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-semibold text-stone-800 mb-3">No vendors selected</h2>
        <button onClick={onBack} className="text-pink-600 font-medium hover:underline">Go back to explore</button>
      </div>
    );
  }

  const isDifferent = (key: keyof typeof selectedVendors[0]) => {
    if (selectedVendors.length < 2) return false;
    const firstValue = selectedVendors[0][key];
    return selectedVendors.some(v => v[key] !== firstValue);
  };

  return (
    <div className="bg-stone-25 min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-stone-100">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-800 transition-all">
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-xl font-display font-bold text-stone-800">Compare Vendors</h1>
              <p className="text-xs text-stone-400">{selectedVendors.length} vendors selected</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-stone-50 px-3 py-1.5 rounded-lg border border-stone-100">
            <span className="text-xs text-stone-500 font-medium">Highlight Differences</span>
            <button
              onClick={() => setHighlightDifferences(!highlightDifferences)}
              className={`relative w-9 h-5 rounded-full transition-colors ${highlightDifferences ? 'bg-pink-600' : 'bg-stone-300'}`}
            >
              <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${highlightDifferences ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="overflow-x-auto pb-6">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="min-w-[160px] p-4 text-left align-top">
                  <div className="bg-pink-50 p-4 rounded-xl border border-pink-100">
                    <Sparkles className="text-pink-500 mb-2" size={18} />
                    <h4 className="font-semibold text-pink-900 text-sm mb-1">Decision Guide</h4>
                    <p className="text-[10px] text-pink-700">Key differences highlighted to help you choose.</p>
                  </div>
                </th>
                {selectedVendors.map(v => (
                  <th key={v.id} className="min-w-[240px] p-4 align-top group">
                    <div className="relative mb-4 rounded-xl overflow-hidden aspect-[4/3]">
                      <img src={v.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={v.name} />
                      <button
                        onClick={() => onRemove(v.id)}
                        className="absolute top-2 right-2 p-1.5 bg-white/80 backdrop-blur rounded-lg text-stone-400 hover:text-pink-600 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <h3 className="font-semibold text-stone-800 mb-1">{v.name}</h3>
                    <div className="flex items-center justify-center gap-1 text-stone-400 text-xs">
                      <MapPin size={10} className="text-pink-500" /> {v.city}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {/* Rating */}
              <tr className={highlightDifferences && isDifferent('rating') ? 'bg-pink-50/30' : ''}>
                <td className="p-5">
                  <div className="text-xs text-stone-400 flex items-center gap-2"><Star size={12} className="text-pink-500" /> Rating</div>
                </td>
                {selectedVendors.map(v => (
                  <td key={`rating-${v.id}`} className="p-5 text-center">
                    <div className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-stone-100">
                      <span className="text-lg font-bold text-stone-800">{v.rating}</span>
                      <Star size={12} className="text-amber-400 fill-amber-400" />
                    </div>
                    <div className="text-[10px] text-stone-400 mt-1">{v.reviewsCount} reviews</div>
                  </td>
                ))}
              </tr>

              {/* Price */}
              <tr className={highlightDifferences && isDifferent('price') ? 'bg-pink-50/30' : ''}>
                <td className="p-5">
                  <div className="text-xs text-stone-400 flex items-center gap-2"><IndianRupee size={12} className="text-pink-500" /> Price</div>
                </td>
                {selectedVendors.map(v => (
                  <td key={`price-${v.id}`} className="p-5 text-center">
                    <div className="font-bold text-stone-800">{v.price.split(' per')[0]}</div>
                    <div className="text-[10px] text-stone-400">Starting</div>
                  </td>
                ))}
              </tr>

              {/* Capacity */}
              <tr className={highlightDifferences && isDifferent('capacity') ? 'bg-pink-50/30' : ''}>
                <td className="p-5">
                  <div className="text-xs text-stone-400 flex items-center gap-2"><Users size={12} className="text-pink-500" /> Capacity</div>
                </td>
                {selectedVendors.map(v => (
                  <td key={`capacity-${v.id}`} className="p-5 text-center">
                    <div className="font-medium text-stone-700">{v.capacity || "N/A"}</div>
                  </td>
                ))}
              </tr>

              {/* Credibility */}
              <tr>
                <td className="p-5">
                  <div className="text-xs text-stone-400 flex items-center gap-2"><Award size={12} className="text-pink-500" /> Status</div>
                </td>
                {selectedVendors.map(v => (
                  <td key={`credibility-${v.id}`} className="p-5 text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-emerald-600 text-[10px] font-medium bg-emerald-50 px-2 py-1 rounded-md flex items-center gap-1">
                        <ShieldCheck size={10} /> Verified
                      </span>
                      {v.isPremium && (
                        <span className="text-pink-600 text-[10px] font-medium bg-pink-50 px-2 py-1 rounded-md flex items-center gap-1">
                          <Sparkles size={10} /> Featured
                        </span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Features */}
              <tr>
                <td className="p-5 align-top">
                  <div className="text-xs text-stone-400 flex items-center gap-2"><Check size={12} className="text-pink-500" /> Features</div>
                </td>
                {selectedVendors.map(v => (
                  <td key={`features-${v.id}`} className="p-5 align-top">
                    <div className="flex flex-col gap-1.5">
                      {(v.services || ['Professional Consultation', 'Package Customization']).map((s, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-xs text-stone-600">
                          <Check size={10} className="text-emerald-500" /> {s}
                        </div>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Description */}
              <tr>
                <td className="p-5 align-top">
                  <div className="text-xs text-stone-400 flex items-center gap-2"><Info size={12} className="text-pink-500" /> About</div>
                </td>
                {selectedVendors.map(v => (
                  <td key={`desc-${v.id}`} className="p-5 align-top">
                    <p className="text-xs text-stone-500 leading-relaxed line-clamp-3">{v.description}</p>
                  </td>
                ))}
              </tr>

              {/* Actions */}
              <tr>
                <td></td>
                {selectedVendors.map(v => (
                  <td key={`actions-${v.id}`} className="p-6 text-center">
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => onVendorSelect(v.id)}
                        className="w-full bg-stone-950 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-pink-600 transition-all"
                      >
                        View Profile
                      </button>
                      <button className="flex items-center justify-center gap-1.5 text-xs text-stone-400 hover:text-pink-600">
                        <ShoppingBag size={12} /> Check Availability
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ComparisonView;
