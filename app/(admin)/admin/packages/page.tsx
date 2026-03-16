'use client';

import { useEffect, useState, useCallback } from 'react';

interface Package {
  id: string;
  name: string;
  slug: string;
  celebrationType: string;
  tier: 'essential' | 'premium' | 'grand';
  guestRangeMin: number;
  guestRangeMax: number;
  basePrice: number;
  description: string | null;
  shortDescription: string | null;
  coverImage: string | null;
  services: unknown;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

interface PackageForm {
  name: string;
  celebrationType: string;
  tier: string;
  basePrice: string;
  guestRangeMin: string;
  guestRangeMax: string;
  description: string;
  shortDescription: string;
  isActive: boolean;
  sortOrder: string;
}

const BLANK_FORM: PackageForm = {
  name: '',
  celebrationType: 'wedding',
  tier: 'essential',
  basePrice: '',
  guestRangeMin: '0',
  guestRangeMax: '9999',
  description: '',
  shortDescription: '',
  isActive: true,
  sortOrder: '0',
};

const CELEBRATION_TYPES = [
  'wedding', 'birthday', 'anniversary', 'baby_shower',
  'graduation', 'engagement', 'housewarming', 'corporate_farewell', 'other',
];

const TIERS = ['essential', 'premium', 'grand'];

const TIER_BADGE: Record<string, { bg: string; text: string; accent: string; icon: string }> = {
  essential: { bg: 'bg-slate-100', text: 'text-slate-700', accent: 'from-slate-400 to-slate-500', icon: '⚙️' },
  premium:   { bg: 'bg-indigo-100', text: 'text-indigo-700', accent: 'from-indigo-500 to-blue-600', icon: '💎' },
  grand:     { bg: 'bg-amber-100', text: 'text-amber-700', accent: 'from-amber-500 to-orange-500', icon: '👑' },
};

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputClass = "w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition";

export default function PackagesPage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);
  const [form, setForm] = useState<PackageForm>(BLANK_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/packages');
      if (!res.ok) throw new Error('Failed to fetch packages');
      const data = await res.json();
      setPackages(data.packages);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const openAdd = () => {
    setEditingPackage(null);
    setForm(BLANK_FORM);
    setShowModal(true);
  };

  const openEdit = (pkg: Package) => {
    setEditingPackage(pkg);
    setForm({
      name: pkg.name,
      celebrationType: pkg.celebrationType,
      tier: pkg.tier,
      basePrice: String(pkg.basePrice),
      guestRangeMin: String(pkg.guestRangeMin),
      guestRangeMax: String(pkg.guestRangeMax),
      description: pkg.description ?? '',
      shortDescription: pkg.shortDescription ?? '',
      isActive: pkg.isActive,
      sortOrder: String(pkg.sortOrder),
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.basePrice) {
      alert('Name and base price are required');
      return;
    }
    setSaving(true);
    try {
      const method = editingPackage ? 'PATCH' : 'POST';
      const url = editingPackage ? `/api/admin/packages/${editingPackage.id}` : '/api/admin/packages';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save package');
      setShowModal(false);
      await fetchPackages();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Error saving package');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/packages/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to deactivate package');
      setDeleteConfirm(null);
      await fetchPackages();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Error deactivating package');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Package Management</h2>
          <p className="text-slate-500 text-sm mt-1">Create and manage event packages for customers</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Package
        </button>
      </div>

      {/* Content */}
      {error ? (
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-12 text-center">
          <p className="text-red-600 font-semibold">{error}</p>
        </div>
      ) : loading ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
          <div className="inline-block w-7 h-7 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : packages.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <p className="text-slate-600 font-semibold text-lg">No packages yet</p>
          <p className="text-slate-400 text-sm mt-1">Add your first package to get started</p>
          <button onClick={openAdd} className="mt-4 flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm mx-auto">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Package
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {packages.map((pkg) => {
            const tier = TIER_BADGE[pkg.tier] ?? TIER_BADGE.essential;
            return (
              <div key={pkg.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
                {/* Tier accent */}
                <div className={`h-1.5 bg-gradient-to-r ${tier.accent}`} />
                <div className="p-5">
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${tier.bg} ${tier.text}`}>
                          {tier.icon} {pkg.tier}
                        </span>
                        {!pkg.isActive && (
                          <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">Inactive</span>
                        )}
                      </div>
                      <h3 className="font-bold text-slate-900 text-base truncate">{pkg.name}</h3>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="capitalize">{pkg.celebrationType.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{pkg.guestRangeMin}–{pkg.guestRangeMax === 9999 ? '∞' : pkg.guestRangeMax} guests</span>
                    </div>
                    {pkg.shortDescription && (
                      <p className="text-xs text-slate-400 line-clamp-2 mt-2">{pkg.shortDescription}</p>
                    )}
                  </div>

                  {/* Price + Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div>
                      <p className="text-xs text-slate-400 font-medium">Starting from</p>
                      <p className="text-lg font-black text-slate-900">₹{pkg.basePrice.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(pkg)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      {pkg.isActive && (
                        <button
                          onClick={() => setDeleteConfirm(pkg.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                          </svg>
                          Deactivate
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white rounded-t-2xl z-10">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{editingPackage ? 'Edit Package' : 'Add New Package'}</h3>
                <p className="text-sm text-slate-400 mt-0.5">{editingPackage ? 'Update package details' : 'Fill in the details to create a new package'}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition">
                <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <FormField label="Package Name" required>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      className={inputClass}
                      placeholder="e.g., Royal Wedding Package"
                    />
                  </FormField>
                </div>

                <FormField label="Celebration Type" required>
                  <select
                    value={form.celebrationType}
                    onChange={(e) => setForm((f) => ({ ...f, celebrationType: e.target.value }))}
                    className={inputClass}
                  >
                    {CELEBRATION_TYPES.map((t) => (
                      <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Tier" required>
                  <select
                    value={form.tier}
                    onChange={(e) => setForm((f) => ({ ...f, tier: e.target.value }))}
                    className={inputClass}
                  >
                    {TIERS.map((t) => (
                      <option key={t} value={t} className="capitalize">{t}</option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Base Price (₹)" required>
                  <input
                    type="number"
                    value={form.basePrice}
                    onChange={(e) => setForm((f) => ({ ...f, basePrice: e.target.value }))}
                    className={inputClass}
                    placeholder="e.g., 150000"
                  />
                </FormField>

                <FormField label="Sort Order">
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Min Guests">
                  <input
                    type="number"
                    value={form.guestRangeMin}
                    onChange={(e) => setForm((f) => ({ ...f, guestRangeMin: e.target.value }))}
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Max Guests">
                  <input
                    type="number"
                    value={form.guestRangeMax}
                    onChange={(e) => setForm((f) => ({ ...f, guestRangeMax: e.target.value }))}
                    className={inputClass}
                  />
                </FormField>

                <div className="sm:col-span-2">
                  <FormField label="Short Description">
                    <input
                      type="text"
                      value={form.shortDescription}
                      onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))}
                      className={inputClass}
                      placeholder="One-line tagline shown in listings"
                    />
                  </FormField>
                </div>

                <div className="sm:col-span-2">
                  <FormField label="Description">
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      rows={4}
                      className={`${inputClass} resize-none`}
                      placeholder="Full description of what's included..."
                    />
                  </FormField>
                </div>

                <div className="sm:col-span-2">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div
                      className={`relative w-11 h-6 rounded-full transition-colors ${form.isActive ? 'bg-indigo-600' : 'bg-slate-200'}`}
                      onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700">Active</p>
                      <p className="text-xs text-slate-400">Package is visible to customers</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex items-center gap-2 border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : editingPackage ? 'Save Changes' : 'Create Package'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Deactivate Package?</h3>
                <p className="text-sm text-slate-500 mt-1">This package will be hidden from customers. You can reactivate it anytime by editing.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-xl hover:bg-red-700 transition shadow-sm"
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
