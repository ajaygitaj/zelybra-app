'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Save, IndianRupee, Image, Tag, MapPin, Loader2 } from 'lucide-react';

const listingSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  basePrice: z.number({ invalid_type_error: 'Enter a valid price' }).min(0),
  pricePerGuest: z.number().min(0).optional(),
  category: z.string().min(1, 'Category is required'),
  city: z.string().min(1, 'City is required'),
  imageUrl: z.string().url('Must be a valid image URL').optional().or(z.literal('')),
  isActive: z.boolean(),
});

type ListingFormValues = z.infer<typeof listingSchema>;

const CATEGORIES = ['Luxury Banquets', 'Farmhouses & Lawns', 'Photographers', 'Villas & Resorts', 'Decorators', 'Caterers', 'Entertainment'];

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [listingId, setListingId] = useState<string>('');

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<ListingFormValues>({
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
            imageUrl: data.imageUrl,
            isActive: data.isActive,
          });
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
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? 'Failed to save listing');
      }
      router.push('/vendor/listings');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `block w-full px-3 py-2.5 border rounded-lg sm:text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white transition-colors ${
      hasError ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600'
    }`;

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
        <Link href="/vendor/listings" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Listing</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-mono">{listingId}</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Details */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Listing Details</h2>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Service / Package Name *</label>
              <input {...register('name')} type="text" className={inputClass(!!errors.name)} />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
              <textarea {...register('description')} rows={4} className={inputClass(!!errors.description)} />
              {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1.5">
                  <Tag className="w-4 h-4" /> Category *
                </label>
                <select {...register('category')} className={inputClass(!!errors.category)}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> City *
                </label>
                <input {...register('city')} type="text" className={inputClass(!!errors.city)} />
                {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-purple-600" /> Pricing
            </h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Base Price (₹) *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none text-sm">₹</span>
                <input {...register('basePrice', { valueAsNumber: true })} type="number" min={0} className={`${inputClass(!!errors.basePrice)} pl-7`} />
              </div>
              {errors.basePrice && <p className="mt-1 text-xs text-red-600">{errors.basePrice.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price Per Guest (₹) <span className="text-gray-400 font-normal">optional</span></label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none text-sm">₹</span>
                <input {...register('pricePerGuest', { valueAsNumber: true })} type="number" min={0} className={`${inputClass(!!errors.pricePerGuest)} pl-7`} />
              </div>
            </div>
          </div>
        </div>

        {/* Media & Status */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Media & Visibility</h2>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1.5">
                <Image className="w-4 h-4" /> Cover Image URL <span className="text-gray-400 font-normal">optional</span>
              </label>
              <input {...register('imageUrl')} type="url" placeholder="https://..." className={inputClass(!!errors.imageUrl)} />
              {errors.imageUrl && <p className="mt-1 text-xs text-red-600">{errors.imageUrl.message}</p>}
            </div>

            <div className="flex items-center justify-between py-3 px-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Publish Listing</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Make this listing visible to customers</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input {...register('isActive')} type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-purple-400 dark:bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link href="/vendor/listings" className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm">
            Cancel
          </Link>
          <button type="submit" disabled={!isDirty || isSaving}
            className="flex items-center px-5 py-2.5 bg-[#E0115F] hover:bg-[#c00e51] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors shadow-sm text-sm">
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
