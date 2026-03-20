'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Save, IndianRupee, Tag, MapPin, Loader2, Plus, X, Package } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { listingKeys } from '@/zelybra-vendor/modules/listings/listings.hooks';
import { ImageUpload } from '@/zelybra-vendor/components/shared/ImageUpload';

type PackageVariant = { id: string; name: string; price: number; description: string; };

const listingSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  basePrice: z.number({ invalid_type_error: 'Enter a valid price' }).min(0),
  pricePerGuest: z.number().min(0).optional(),
  category: z.string().min(1, 'Category is required'),
  city: z.string().min(1, 'City is required'),
  isActive: z.boolean(),
});

type ListingFormValues = z.infer<typeof listingSchema>;

const CATEGORIES = ['Luxury Banquets', 'Farmhouses & Lawns', 'Photographers', 'Villas & Resorts', 'Decorators', 'Caterers', 'Entertainment'];

const inputClass = (hasError: boolean) =>
  `block w-full px-3 py-2.5 border rounded-lg sm:text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
    hasError ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-200'
  }`;

function TagInput({ label, placeholder, value, onChange }: { label: string; placeholder?: string; value: string[]; onChange: (v: string[]) => void }) {
  const [input, setInput] = useState('');
  const add = () => {
    const trimmed = input.trim();
    if (trimmed && !value.includes(trimmed)) onChange([...value, trimmed]);
    setInput('');
  };
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="flex gap-2 mb-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
        />
        <button type="button" onClick={add} className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-600 flex items-center gap-1 transition-colors">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((item, i) => (
            <span key={i} className="flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-700 text-xs rounded-full border border-purple-100">
              {item}
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="ml-0.5 text-purple-400 hover:text-purple-700">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [listingId, setListingId] = useState<string>('');
  const [imageUrl, setImageUrl] = useState('');
  const [inclusions, setInclusions] = useState<string[]>([]);
  const [exclusions, setExclusions] = useState<string[]>([]);
  const [packages, setPackages] = useState<PackageVariant[]>([]);

  const addPackage = () => {
    setPackages([...packages, { id: Date.now().toString(), name: '', price: 0, description: '' }]);
  };
  const updatePackage = (id: string, field: keyof PackageVariant, value: string | number) => {
    setPackages(packages.map(p => p.id === id ? { ...p, [field]: value } : p));
  };
  const removePackage = (id: string) => {
    setPackages(packages.filter(p => p.id !== id));
  };

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
  });

  useEffect(() => {
    params.then(({ id }) => {
      setListingId(id);
      fetch(`/api/vendor/services/${id}`, { credentials: 'include' })
        .then(async (res) => {
          if (!res.ok) throw new Error('Listing not found');
          return res.json();
        })
        .then((data) => {
          reset({
            name: data.name,
            description: data.description,
            basePrice: data.basePrice,
            pricePerGuest: data.pricePerGuest,
            category: data.category,
            city: data.city,
            isActive: data.isActive,
          });
          setImageUrl(data.imageUrl ?? '');
          setInclusions(data.inclusions ?? []);
          setExclusions(data.exclusions ?? []);
          setPackages(data.packages ?? []);
        })
        .catch((err) => setError(err.message))
        .finally(() => setIsLoading(false));
    });
  }, [params, reset]);

  const onSubmit = async (data: ListingFormValues) => {
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/vendor/services/${listingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...data, imageUrl, inclusions, exclusions, packages }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Server error (${res.status})`);
      }
      await qc.invalidateQueries({ queryKey: listingKeys.all });
      router.push('/vendor/listings');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/vendor/listings" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Listing</h1>
          <p className="text-xs text-gray-500 mt-0.5 font-mono">{listingId}</p>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Details */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-base font-semibold text-gray-900">Listing Details</h2>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Service / Package Name *</label>
              <input {...register('name')} type="text" className={inputClass(!!errors.name)} />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <textarea {...register('description')} rows={4} className={inputClass(!!errors.description)} />
              {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1.5"><Tag className="w-4 h-4" /> Category *</label>
                <select {...register('category')} className={inputClass(!!errors.category)}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1.5"><MapPin className="w-4 h-4" /> City *</label>
                <input {...register('city')} type="text" className={inputClass(!!errors.city)} />
                {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-purple-600" /> Pricing
            </h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Base Price (₹) *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none text-sm">₹</span>
                <input {...register('basePrice', { valueAsNumber: true })} type="number" min={0} className={`${inputClass(!!errors.basePrice)} pl-7`} />
              </div>
              {errors.basePrice && <p className="mt-1 text-xs text-red-600">{errors.basePrice.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price Per Guest (₹) <span className="text-gray-400 font-normal">optional</span></label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none text-sm">₹</span>
                <input {...register('pricePerGuest', { valueAsNumber: true })} type="number" min={0} className={`${inputClass(!!errors.pricePerGuest)} pl-7`} />
              </div>
            </div>
          </div>
        </div>

        {/* Package Variants */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-purple-600" /> Package Variants
            </h2>
            <button type="button" onClick={addPackage} className="text-sm font-medium text-pink-600 hover:text-pink-700 flex items-center gap-1">
              <Plus className="w-4 h-4" /> Add Package
            </button>
          </div>
          <div className="p-6 space-y-4">
            {packages.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No packages added. Add variants like "Silver", "Gold", etc. to offer different pricing tiers.</p>
            ) : (
              packages.map((pkg, idx) => (
                <div key={pkg.id} className="p-4 border border-gray-200 rounded-xl relative">
                  <button type="button" onClick={() => removePackage(pkg.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500">
                    <X className="w-4 h-4" />
                  </button>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Package Name</label>
                      <input type="text" value={pkg.name} onChange={e => updatePackage(pkg.id, 'name', e.target.value)} placeholder="e.g. Gold Event Package" className="w-full text-sm py-2 px-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-pink-500 focus:border-pink-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Price (₹)</label>
                      <input type="number" min={0} value={pkg.price || ''} onChange={e => updatePackage(pkg.id, 'price', Number(e.target.value))} className="w-full text-sm py-2 px-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-pink-500 focus:border-pink-500 outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Description & Inclusions</label>
                    <textarea rows={2} value={pkg.description} onChange={e => updatePackage(pkg.id, 'description', e.target.value)} placeholder="What's specifically included in this tier?" className="w-full text-sm py-2 px-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-pink-500 focus:border-pink-500 outline-none" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Inclusions & Exclusions */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-base font-semibold text-gray-900">What's Included / Excluded</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <TagInput label="Inclusions" placeholder="e.g. Decoration, DJ" value={inclusions} onChange={setInclusions} />
            <TagInput label="Exclusions" placeholder="e.g. Alcohol, Photography" value={exclusions} onChange={setExclusions} />
          </div>
        </div>

        {/* Media & Status */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-base font-semibold text-gray-900">Media & Visibility</h2>
          </div>
          <div className="p-6 space-y-5">
            <ImageUpload
              label="Cover Image (required to publish)"
              value={imageUrl}
              onChange={setImageUrl}
            />
            <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl">
              <div>
                <p className="text-sm font-medium text-gray-900">Publish Listing</p>
                <p className="text-xs text-gray-500">Make this listing visible to customers</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input {...register('isActive')} type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-purple-400 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link href="/vendor/listings" className="px-5 py-2.5 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors text-sm">
            Cancel
          </Link>
          <button type="submit" disabled={isSaving}
            className="flex items-center px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors shadow-sm text-sm">
            {isSaving ? (
              <><svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>Saving...</>
            ) : (
              <><Save className="w-4 h-4 mr-2" />Save Changes</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
