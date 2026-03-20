'use client';

import { useState } from 'react';
import { useAdminFeatured, useUpdateFeaturedOrder } from '@/zelybra-admin/modules/featured/featured.hooks';

interface FeaturedVendor {
  id: string;
  businessName: string;
  slug: string;
  category: string[];
  cities: string[];
  trustTier: string;
  verificationStatus: string;
  isFeatured: boolean;
  featuredRank: number | null;
  coverImage: string | null;
  minPrice: number;
  maxPrice: number | null;
  createdAt: string;
  user: {
    fullName: string | null;
    email: string | null;
  };
}

const TRUST_TIER_BADGE: Record<string, { bg: string; text: string }> = {
  new:      { bg: 'bg-slate-100', text: 'text-slate-700' },
  verified: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  curated:  { bg: 'bg-purple-100', text: 'text-purple-700' },
};

const VENDOR_COLORS = [
  'from-indigo-500 to-blue-600',
  'from-violet-500 to-purple-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-pink-500 to-rose-600',
];

function getVendorColor(name: string) {
  const idx = (name.charCodeAt(0) || 0) % VENDOR_COLORS.length;
  return VENDOR_COLORS[idx];
}

export default function FeaturedPage() {
  const { data: fetchedVendors = [], isLoading: loading, isError } = useAdminFeatured() as { data: FeaturedVendor[]; isLoading: boolean; isError: boolean };
  const error = isError ? 'Failed to fetch featured vendors' : null;
  const updateOrder = useUpdateFeaturedOrder();
  const saving = updateOrder.isPending;

  const [vendors, setVendors] = useState<FeaturedVendor[]>([]);
  const [edits, setEdits] = useState<Record<string, { featuredRank: number; isFeatured: boolean }>>({});
  const [dirty, setDirty] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Sync local state when remote data loads (only when not dirty)
  const [initialised, setInitialised] = useState(false);
  if (fetchedVendors.length > 0 && !initialised) {
    setVendors(fetchedVendors);
    const init: Record<string, { featuredRank: number; isFeatured: boolean }> = {};
    for (const v of fetchedVendors) init[v.id] = { featuredRank: v.featuredRank ?? 0, isFeatured: v.isFeatured };
    setEdits(init);
    setInitialised(true);
  }

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newVendors = [...vendors];
    const temp = newVendors[index];
    newVendors[index] = newVendors[index - 1];
    newVendors[index - 1] = temp;
    const newEdits = { ...edits };
    newVendors.forEach((v, i) => {
      newEdits[v.id] = { ...newEdits[v.id], featuredRank: i + 1 };
    });
    setVendors(newVendors);
    setEdits(newEdits);
    setDirty(true);
  };

  const moveDown = (index: number) => {
    if (index === vendors.length - 1) return;
    const newVendors = [...vendors];
    const temp = newVendors[index];
    newVendors[index] = newVendors[index + 1];
    newVendors[index + 1] = temp;
    const newEdits = { ...edits };
    newVendors.forEach((v, i) => {
      newEdits[v.id] = { ...newEdits[v.id], featuredRank: i + 1 };
    });
    setVendors(newVendors);
    setEdits(newEdits);
    setDirty(true);
  };

  const toggleFeatured = (id: string) => {
    setEdits((prev) => ({
      ...prev,
      [id]: { ...prev[id], isFeatured: !prev[id]?.isFeatured },
    }));
    setDirty(true);
  };

  const updateRank = (id: string, rank: number) => {
    setEdits((prev) => ({
      ...prev,
      [id]: { ...prev[id], featuredRank: rank },
    }));
    setDirty(true);
  };

  const handleSave = () => {
    setSaveError(null);
    const updates = vendors.map((v) => ({
      id: v.id,
      featuredRank: edits[v.id]?.featuredRank ?? v.featuredRank ?? 0,
      isFeatured: edits[v.id]?.isFeatured ?? v.isFeatured,
    }));
    updateOrder.mutate(updates, {
      onSuccess: () => { setDirty(false); setInitialised(false); },
      onError: () => setSaveError('Failed to save order. Please try again.'),
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Featured Vendors</h2>
          <p className="text-slate-500 text-sm mt-1">Manage featured vendor rankings and homepage visibility</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !dirty}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition shadow-sm ${
            dirty
              ? 'bg-indigo-600 text-white hover:bg-indigo-700 animate-pulse'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          } disabled:animate-none`}
        >
          {saving ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Save Order
            </>
          )}
        </button>
      </div>

      {error ? (
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-12 text-center">
          <p className="text-red-600 font-semibold">{error}</p>
        </div>
      ) : loading ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-slate-50 last:border-0 animate-pulse">
              <div className="w-5 h-5 bg-slate-100 rounded flex-shrink-0" />
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex-shrink-0" />
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-36 bg-slate-100 rounded" />
                <div className="h-3 w-48 bg-slate-100 rounded" />
              </div>
              <div className="h-6 w-24 bg-slate-100 rounded-full flex-shrink-0" />
              <div className="h-8 w-16 bg-slate-100 rounded-lg flex-shrink-0" />
              <div className="flex gap-1 flex-shrink-0">
                <div className="w-8 h-8 bg-slate-100 rounded-lg" />
                <div className="w-8 h-8 bg-slate-100 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : vendors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
          <p className="text-slate-600 font-semibold text-lg">No featured vendors yet</p>
          <p className="text-slate-400 text-sm mt-1">Approve vendors first, then mark them as featured from the Vendors page.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {dirty && (
            <div className="bg-amber-50 border-b border-amber-100 px-6 py-3.5 flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-amber-200 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-amber-700" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-sm text-amber-800 font-medium">You have unsaved changes. Click &quot;Save Order&quot; to apply.</span>
            </div>
          )}

          <div className="divide-y divide-slate-100">
            {vendors.map((vendor, index) => {
              const vendorEdit = edits[vendor.id] ?? { featuredRank: vendor.featuredRank ?? 0, isFeatured: vendor.isFeatured };
              const tierStyle = TRUST_TIER_BADGE[vendor.trustTier] ?? TRUST_TIER_BADGE.new;
              return (
                <div
                  key={vendor.id}
                  className={`flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors ${!vendorEdit.isFeatured ? 'opacity-60' : ''}`}
                >
                  {/* Drag handle */}
                  <div className="text-slate-300 hover:text-slate-500 cursor-grab flex-shrink-0">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M7 2a2 2 0 110 4 2 2 0 010-4zm6 0a2 2 0 110 4 2 2 0 010-4zm-6 6a2 2 0 110 4 2 2 0 010-4zm6 0a2 2 0 110 4 2 2 0 010-4zm-6 6a2 2 0 110 4 2 2 0 010-4zm6 0a2 2 0 110 4 2 2 0 010-4z" />
                    </svg>
                  </div>

                  {/* Rank badge */}
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-black text-sm ${
                    index === 0 ? 'bg-amber-100 text-amber-700' :
                    index === 1 ? 'bg-slate-200 text-slate-600' :
                    index === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-indigo-50 text-indigo-600'
                  }`}>
                    {index + 1}
                  </div>

                  {/* Cover image */}
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 overflow-hidden bg-slate-100">
                    {vendor.coverImage ? (
                      <img src={vendor.coverImage} alt={vendor.businessName} className="w-full h-full object-cover" />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${getVendorColor(vendor.businessName)} flex items-center justify-center`}>
                        <span className="text-white text-base font-black">{vendor.businessName[0]}</span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-semibold text-slate-900 truncate">{vendor.businessName}</p>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold capitalize flex-shrink-0 ${tierStyle.bg} ${tierStyle.text}`}>
                        {vendor.trustTier}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">
                      {vendor.category.join(' · ')} • {vendor.cities.join(', ')}
                    </p>
                    {vendor.user.fullName && (
                      <p className="text-xs text-slate-300 mt-0.5">{vendor.user.fullName}</p>
                    )}
                  </div>

                  {/* Featured toggle */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs font-medium text-slate-500">Featured</span>
                    <button
                      onClick={() => toggleFeatured(vendor.id)}
                      className={`relative w-11 h-6 rounded-full transition-colors ${vendorEdit.isFeatured ? 'bg-indigo-600' : 'bg-slate-200'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${vendorEdit.isFeatured ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {/* Rank input */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-slate-400 font-medium">Rank</span>
                    <input
                      type="number"
                      value={vendorEdit.featuredRank}
                      onChange={(e) => updateRank(vendor.id, parseInt(e.target.value) || 0)}
                      className="w-16 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  {/* Up/Down buttons */}
                  <div className="flex gap-1 flex-shrink-0">
                    <button
                      onClick={() => moveUp(index)}
                      disabled={index === 0}
                      title="Move up"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-25 transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => moveDown(index)}
                      disabled={index === vendors.length - 1}
                      title="Move down"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-25 transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Save error */}
      {saveError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">{saveError}</div>
      )}

      {/* Bottom save bar */}
      {!loading && !error && vendors.length > 0 && dirty && (
        <div className="flex items-center justify-between bg-slate-900 text-white rounded-2xl px-6 py-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
              <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-sm font-medium">You have unsaved changes to the featured order.</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm disabled:opacity-50"
          >
            {saving ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save Changes
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
