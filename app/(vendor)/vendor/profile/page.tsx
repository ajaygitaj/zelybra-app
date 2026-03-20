'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, User, MapPin, Phone, Mail, Building2, Calendar, IndianRupee, Users, Globe, Instagram, Facebook } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useVendorProfile, profileKeys } from '@/zelybra-vendor/modules/profile/profile.hooks';
import { ImageUpload, MultiImageUpload } from '@/zelybra-vendor/components/shared/ImageUpload';
import { useQueryClient } from '@tanstack/react-query';

const CATEGORIES = ['Luxury Banquets', 'Farmhouses & Lawns', 'Photographers', 'Villas & Resorts', 'Decorators', 'Caterers', 'Entertainment'];

const profileSchema = z.object({
 businessName: z.string().min(2, 'Business name must be at least 2 characters').max(50),
 description: z.string().min(20, 'Description must be at least 20 characters'),
 city: z.string().min(2, 'City is required'),
 address: z.string().min(5, 'Full address is required'),
 mobile: z.string().regex(/^[0-9]{10}$/, 'Must be a valid 10-digit number'),
 whatsappNumber: z.string().regex(/^[0-9]{10}$/, 'Must be a valid 10-digit number').optional().or(z.literal('')),
 email: z.string().email('Invalid email address'),
 establishedYear: z.number().min(1800).max(new Date().getFullYear()),
 basicPrice: z.number().min(0, 'Price must be positive'),
 maxPrice: z.number().min(0).optional(),
 capacity: z.number().min(1).optional(),
 category: z.string().min(1, 'Category is required'),
 coverImage: z.string().optional(),
 galleryImages: z.array(z.string()).optional(),
 instagram: z.string().optional(),
 facebook: z.string().optional(),
 website: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const inputClass = (hasError: boolean) =>
 `block w-full px-3 py-2.5 border rounded-lg sm:text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
   hasError ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-200'
 }`;

export default function VendorProfile() {
 const [isSaving, setIsSaving] = useState(false);
 const [saveSuccess, setSaveSuccess] = useState(false);
 const [saveError, setSaveError] = useState<string | null>(null);
 const [coverImage, setCoverImage] = useState('');
 const [galleryImages, setGalleryImages] = useState<string[]>([]);
 const qc = useQueryClient();

 const { data: profileData, isError: loadError } = useVendorProfile();

 const { register, handleSubmit, reset, watch, setValue, formState: { errors, isDirty } } = useForm<ProfileFormValues>({
   resolver: zodResolver(profileSchema),
   defaultValues: { galleryImages: [] },
 });

 useEffect(() => {
   if (profileData) {
     reset({
       businessName: profileData.businessName,
       description: profileData.description ?? '',
       city: profileData.city,
       address: profileData.address,
       mobile: profileData.mobile,
       whatsappNumber: profileData.whatsappNumber ?? '',
       email: profileData.email,
       establishedYear: profileData.establishedYear,
       basicPrice: profileData.basicPrice,
       maxPrice: profileData.maxPrice,
       capacity: profileData.capacity,
       category: profileData.category,
       instagram: (profileData.socialLinks as Record<string,string>)?.instagram ?? '',
       facebook: (profileData.socialLinks as Record<string,string>)?.facebook ?? '',
       website: (profileData.socialLinks as Record<string,string>)?.website ?? '',
     });
     setCoverImage(profileData.coverImage ?? '');
     setGalleryImages((profileData.galleryImages as string[]) ?? []);
   }
 }, [profileData, reset]);

 const onSubmit = async (data: ProfileFormValues) => {
   setIsSaving(true);
   setSaveSuccess(false);
   setSaveError(null);
   try {
     const payload = {
       ...data,
       coverImage,
       galleryImages: galleryImages.filter(Boolean),
       socialLinks: {
         instagram: data.instagram || '',
         facebook: data.facebook || '',
         website: data.website || '',
       },
     };
     const res = await fetch('/api/vendor/profile', {
       method: 'PATCH',
       headers: { 'Content-Type': 'application/json' },
       credentials: 'include',
       body: JSON.stringify(payload),
     });
     if (!res.ok) throw new Error('Failed to save profile. Please try again.');
     await qc.invalidateQueries({ queryKey: profileKeys.profile });
     setSaveSuccess(true);
     reset(data);
     setTimeout(() => setSaveSuccess(false), 3000);
   } catch (err) {
     setSaveError(err instanceof Error ? err.message : 'Failed to save profile.');
   } finally {
     setIsSaving(false);
   }
 };

 return (
   <div className="space-y-6 max-w-4xl mx-auto">
     {loadError && (
       <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
         Failed to load profile. Please refresh the page.
       </div>
     )}
     <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8">
       <div>
         <h1 className="text-2xl font-bold text-gray-900">Business Profile</h1>
         <p className="text-gray-500 mt-1">Manage your public information and base pricing.</p>
       </div>
     </div>

     <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

       {/* Section 1: Basic Information */}
       <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
         <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
           <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
             <Building2 className="w-5 h-5 text-purple-600" />
             1. Basic Information
           </h2>
         </div>
         <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="md:col-span-2">
             <label className="block text-sm font-medium text-gray-700 mb-1">Business Name *</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <User className="h-5 w-5 text-gray-400" />
               </div>
               <input {...register('businessName')} type="text" className={`${inputClass(!!errors.businessName)} pl-10`} placeholder="e.g. The Grand Taj" />
             </div>
             {errors.businessName && <p className="mt-1 text-sm text-red-600">{errors.businessName.message}</p>}
           </div>

           <div className="md:col-span-2">
             <label className="block text-sm font-medium text-gray-700 mb-1">Business Description *</label>
             <textarea {...register('description')} rows={4} className={inputClass(!!errors.description)} placeholder="Tell customers what makes your business special..." />
             {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <MapPin className="h-5 w-5 text-gray-400" />
               </div>
               <input {...register('city')} type="text" className={`${inputClass(!!errors.city)} pl-10`} />
             </div>
             {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>}
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Full Address *</label>
             <input {...register('address')} type="text" className={inputClass(!!errors.address)} />
             {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>}
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Phone className="h-5 w-5 text-gray-400" />
               </div>
               <span className="absolute inset-y-0 left-10 flex items-center text-gray-500 sm:text-sm pointer-events-none">+91</span>
               <input {...register('mobile')} type="tel" maxLength={10} className={`${inputClass(!!errors.mobile)} pl-16`} />
             </div>
             {errors.mobile && <p className="mt-1 text-sm text-red-600">{errors.mobile.message}</p>}
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Phone className="h-5 w-5 text-gray-400" />
               </div>
               <span className="absolute inset-y-0 left-10 flex items-center text-gray-500 sm:text-sm pointer-events-none">+91</span>
               <input {...register('whatsappNumber')} type="tel" maxLength={10} className={`${inputClass(!!errors.whatsappNumber)} pl-16`} placeholder="If different from mobile" />
             </div>
             {errors.whatsappNumber && <p className="mt-1 text-sm text-red-600">{errors.whatsappNumber.message}</p>}
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Mail className="h-5 w-5 text-gray-400" />
               </div>
               <input {...register('email')} type="email" className={`${inputClass(!!errors.email)} pl-10`} />
             </div>
             {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
           </div>
         </div>
       </div>

       {/* Section 2: Details & Pricing */}
       <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
         <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
           <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
             <IndianRupee className="w-5 h-5 text-purple-600" />
             2. Details & Pricing
           </h2>
         </div>
         <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           <div className="lg:col-span-3">
             <label className="block text-sm font-medium text-gray-700 mb-1">Primary Category *</label>
             <select {...register('category')} className={inputClass(!!errors.category)}>
               <option value="">Select category</option>
               {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
             </select>
             {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>}
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Established Year *</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Calendar className="h-5 w-5 text-gray-400" />
               </div>
               <input {...register('establishedYear', { valueAsNumber: true })} type="number" className={`${inputClass(!!errors.establishedYear)} pl-10`} />
             </div>
             {errors.establishedYear && <p className="mt-1 text-sm text-red-600">{errors.establishedYear.message}</p>}
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Max Capacity (Guests)</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Users className="h-5 w-5 text-gray-400" />
               </div>
               <input {...register('capacity', { valueAsNumber: true })} type="number" className={`${inputClass(!!errors.capacity)} pl-10`} />
             </div>
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Min Price (₹) *</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <IndianRupee className="h-5 w-5 text-gray-400" />
               </div>
               <input {...register('basicPrice', { valueAsNumber: true })} type="number" min={0} className={`${inputClass(!!errors.basicPrice)} pl-10`} />
             </div>
             {errors.basicPrice && <p className="mt-1 text-sm text-red-600">{errors.basicPrice.message}</p>}
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Max Price (₹) <span className="font-normal text-gray-400">optional</span></label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <IndianRupee className="h-5 w-5 text-gray-400" />
               </div>
               <input {...register('maxPrice', { valueAsNumber: true })} type="number" min={0} className={`${inputClass(!!errors.maxPrice)} pl-10`} />
             </div>
           </div>
         </div>
       </div>

       {/* Section 3: Media */}
       <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
         <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
           <h2 className="text-lg font-semibold text-gray-900">3. Media</h2>
         </div>
         <div className="p-6 space-y-6">
           <ImageUpload
             label="Cover Image *"
             value={coverImage}
             onChange={setCoverImage}
           />
           <MultiImageUpload
             label="Gallery Images (shown in vendor profile)"
             value={galleryImages}
             onChange={setGalleryImages}
             max={10}
           />
         </div>
       </div>

       {/* Section 4: Social Links */}
       <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
         <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
           <h2 className="text-lg font-semibold text-gray-900">4. Social & Web Links <span className="text-sm font-normal text-gray-400">optional</span></h2>
         </div>
         <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1.5"><Instagram className="w-4 h-4" /> Instagram</label>
             <input {...register('instagram')} type="url" placeholder="https://instagram.com/..." className={inputClass(false)} />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1.5"><Facebook className="w-4 h-4" /> Facebook</label>
             <input {...register('facebook')} type="url" placeholder="https://facebook.com/..." className={inputClass(false)} />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1.5"><Globe className="w-4 h-4" /> Website</label>
             <input {...register('website')} type="url" placeholder="https://..." className={inputClass(false)} />
           </div>
         </div>
       </div>

       {/* Submit */}
       <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
         {saveError && <span className="text-red-600 font-medium text-sm">{saveError}</span>}
         {saveSuccess && <span className="text-green-600 font-medium text-sm">Profile updated successfully!</span>}

         <button
           type="submit"
           disabled={isSaving}
           className="flex items-center px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:from-purple-700 hover:to-pink-700"
         >
           {isSaving ? (
             <span className="flex items-center">
               <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
               Saving...
             </span>
           ) : (
             <span className="flex items-center"><Save className="w-4 h-4 mr-2" />Save Profile</span>
           )}
         </button>
       </div>
     </form>
   </div>
 );
}
