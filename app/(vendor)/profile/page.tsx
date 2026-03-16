'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, User, MapPin, Phone, Mail, Building2, Calendar, IndianRupee, Users } from 'lucide-react';
import { useState } from 'react';

// Zod Schema for strict typing and validation
const profileSchema = z.object({
  businessName: z.string().min(2, 'Business name must be at least 2 characters').max(50),
  city: z.string().min(2, 'City is required'),
  address: z.string().min(5, 'Full address is required'),
  mobile: z.string().regex(/^[0-9]{10}$/, 'Must be a valid 10-digit number'),
  email: z.string().email('Invalid email address'),
  establishedYear: z.number().min(1800).max(new Date().getFullYear()),
  basicPrice: z.number().min(0, 'Price must be positive'),
  capacity: z.number().min(1, 'Capacity must be at least 1').optional(),
  category: z.string().min(1, 'Category is required'),
  // Dynamic fields could be added here
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function VendorProfile() {
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Initialize form with react-hook-form and Zod
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      businessName: 'The Grand Taj',
      city: 'Mumbai',
      address: 'Andheri West, Mumbai, Maharashtra 400053',
      mobile: '9876543210',
      email: 'hello@grandtaj.com',
      establishedYear: 2015,
      basicPrice: 150000,
      capacity: 500,
      category: 'Luxury Banquets',
    },
  });

  const onSubmit = async (data: ProfileFormValues) => {
    setIsSaving(true);
    setSaveSuccess(false);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log('Saved data:', data);
    setIsSaving(false);
    setSaveSuccess(true);
    
    // Hide success message after 3 seconds
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Business Profile</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your public information and base pricing.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        
        {/* Section 1: Basic Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-purple-600 dark:text-purple-400" />
              1. Basic Information
            </h2>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Business Name */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Business Name *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  {...register('businessName')}
                  type="text"
                  className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white sm:text-sm transition-colors ${
                    errors.businessName ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                  placeholder="e.g. The Grand Taj"
                />
              </div>
              {errors.businessName && <p className="mt-1 text-sm text-red-600">{errors.businessName.message}</p>}
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                City *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  {...register('city')}
                  type="text"
                  className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white sm:text-sm transition-colors ${
                    errors.city ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
              </div>
              {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>}
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Full Address *
              </label>
              <input
                {...register('address')}
                type="text"
                className={`block w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white sm:text-sm transition-colors ${
                  errors.address ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>}
            </div>

            {/* Mobile Contact */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Mobile Number (WhatsApp) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                <div className="absolute inset-y-0 left-10 flex items-center pointer-events-none text-gray-500 sm:text-sm">
                  +91
                </div>
                <input
                  {...register('mobile')}
                  type="tel"
                  maxLength={10}
                  className={`block w-full pl-16 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white sm:text-sm transition-colors ${
                    errors.mobile ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
              </div>
              {errors.mobile && <p className="mt-1 text-sm text-red-600">{errors.mobile.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  {...register('email')}
                  type="email"
                  className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white sm:text-sm transition-colors ${
                    errors.email ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
            </div>
          </div>
        </div>

        {/* Section 2: Details & Pricing */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <IndianRupee className="w-5 h-5 mr-2 text-purple-600 dark:text-purple-400" />
              2. Details & Base Pricing
            </h2>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Category */}
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Primary Category *
              </label>
              <select
                {...register('category')}
                className="block w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white sm:text-sm"
              >
                <option value="Luxury Banquets">Luxury Banquets</option>
                <option value="Farmhouses & Lawns">Farmhouses & Lawns</option>
                <option value="Photographers">Photographers</option>
                <option value="Villas & Resorts">Villas & Resorts</option>
                <option value="Decorators">Decorators</option>
              </select>
            </div>

            {/* Established Year */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Established Year *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  {...register('establishedYear', { valueAsNumber: true })}
                  type="number"
                  className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white sm:text-sm transition-colors ${
                    errors.establishedYear ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
              </div>
              {errors.establishedYear && <p className="mt-1 text-sm text-red-600">{errors.establishedYear.message}</p>}
            </div>

            {/* Capacity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Capacity (Guests)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  {...register('capacity', { valueAsNumber: true })}
                  type="number"
                  className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white sm:text-sm transition-colors ${
                    errors.capacity ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
              </div>
              {errors.capacity && <p className="mt-1 text-sm text-red-600">{errors.capacity.message}</p>}
            </div>

            {/* Base Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Base Price (₹) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IndianRupee className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  {...register('basicPrice', { valueAsNumber: true })}
                  type="number"
                  className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-900 dark:text-white sm:text-sm transition-colors ${
                    errors.basicPrice ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
              </div>
              {errors.basicPrice && <p className="mt-1 text-sm text-red-600">{errors.basicPrice.message}</p>}
            </div>

          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          {saveSuccess && (
            <span className="text-green-600 dark:text-green-400 font-medium text-sm flex items-center">
              Profile updated successfully!
            </span>
          )}
          
          <button
            type="button"
            className="px-6 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={!isDirty || isSaving}
            className={`flex items-center px-6 py-2.5 bg-[#E0115F] text-white font-medium rounded-lg transition-all shadow-sm
              ${(!isDirty || isSaving) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#c00e51] hover:shadow-md'}
            `}
          >
            {isSaving ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </span>
            ) : (
              <span className="flex items-center">
                <Save className="w-4 h-4 mr-2" />
                Save Profile
              </span>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
