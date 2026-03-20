'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Plus, Edit2, Trash2, MapPin, Search, AlertTriangle } from 'lucide-react';
import { useVendorServices, useDeleteService } from '@/zelybra-vendor/modules/listings/listings.hooks';

type Listing = {
 id: string;
 name: string;
 category: string;
 city: string;
 basePrice: number;
 status: string;
 image: string;
};

export default function VendorListings() {
 const [deleteModalOpen, setDeleteModalOpen] = useState(false);
 const [listingToDelete, setListingToDelete] = useState<string | null>(null);
 const { data: listings = [], isLoading } = useVendorServices() as { data: Listing[]; isLoading: boolean };
 const deleteService = useDeleteService();

 const confirmDelete = (id: string) => {
 setListingToDelete(id);
 setDeleteModalOpen(true);
 };

 const executeDelete = () => {
 if (!listingToDelete) return;
 deleteService.mutate(listingToDelete);
 setDeleteModalOpen(false);
 setListingToDelete(null);
 };

 return (
 <div className="space-y-6 max-w-5xl mx-auto">
 {/* Header */}
 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
 <div>
 <h1 className="text-2xl font-bold text-gray-900">My Listings</h1>
 <p className="text-gray-500 mt-1">Manage your services, packages, and venues.</p>
 </div>
 <Link
 href="/vendor/listings/new"
 className="flex items-center px-4 py-2 bg-[#E0115F] hover:bg-[#c00e51] text-white rounded-lg font-medium transition-colors shadow-sm"
 >
 <Plus className="w-5 h-5 mr-1" />
 Add New Listing
 </Link>
 </div>

 {/* Tools Filter Bar */}
 <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-4">
 <div className="relative flex-grow">
 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
 <Search className="h-5 w-5 text-gray-400" />
 </div>
 <input
 type="text"
 className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-pink-500 focus:border-pink-500 sm:text-sm"
 placeholder="Search listings..."
 />
 </div>
 <select className="block w-full sm:w-48 pl-3 pr-10 py-2 text-base border-gray-200 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm rounded-lg ">
 <option>All Categories</option>
 <option>Venues</option>
 <option>Decor</option>
 <option>Photography</option>
 </select>
 </div>

 {/* Table */}
 <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
 <div className="overflow-x-auto">
 <table className="min-w-full divide-y divide-gray-100">
 <thead className="bg-gray-50">
 <tr>
 <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
 Service / Venue
 </th>
 <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
 Category & City
 </th>
 <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
 Base Price
 </th>
 <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
 Status
 </th>
 <th scope="col" className="relative px-6 py-3">
 <span className="sr-only">Actions</span>
 </th>
 </tr>
 </thead>
 <tbody className="bg-white divide-y divide-gray-100">
 {isLoading ? (
   Array.from({ length: 3 }).map((_, i) => (
     <tr key={i}>
       <td className="px-6 py-4">
         <div className="flex items-center gap-4">
           <div className="h-12 w-12 rounded-lg bg-gray-100 animate-pulse" />
           <div className="space-y-2">
             <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
             <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />
           </div>
         </div>
       </td>
       <td className="px-6 py-4"><div className="h-5 w-20 bg-gray-100 rounded animate-pulse" /></td>
       <td className="px-6 py-4"><div className="h-4 w-16 bg-gray-100 rounded animate-pulse" /></td>
       <td className="px-6 py-4"><div className="h-5 w-14 bg-gray-100 rounded-full animate-pulse" /></td>
       <td className="px-6 py-4"><div className="h-4 w-16 bg-gray-100 rounded animate-pulse ml-auto" /></td>
     </tr>
   ))
 ) : listings.length === 0 ? (
 <tr>
 <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500">
 No listings found. Click &quot;Add New Listing&quot; to create your first package!
 </td>
 </tr>
 ) : (
 listings.map((listing) => (
 <tr key={listing.id} className="hover:bg-gray-50 transition-colors">
 <td className="px-6 py-4 whitespace-nowrap">
 <div className="flex items-center">
 <div className="h-12 w-12 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
 {listing.image ? (
  <img className="h-12 w-12 object-cover" src={listing.image} alt="" />
 ) : (
  <div className="h-12 w-12 flex items-center justify-center bg-pink-50 text-pink-600 text-sm font-bold">
   {listing.name.charAt(0).toUpperCase()}
  </div>
 )}
 </div>
 <div className="ml-4">
 <div className="text-sm font-bold text-gray-900">{listing.name}</div>
 <div className="text-xs text-gray-500">{listing.id}</div>
 </div>
 </div>
 </td>
 <td className="px-6 py-4 whitespace-nowrap">
 <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-md bg-[#fff1f2] text-[#E0115F] ">
 {listing.category}
 </span>
 <div className="flex items-center text-xs text-gray-500 mt-1.5 ml-1">
 <MapPin className="h-3 w-3 mr-1" /> {listing.city}
 </div>
 </td>
 <td className="px-6 py-4 whitespace-nowrap">
 <div className="text-sm font-medium text-gray-900">
 ₹ {listing.basePrice.toLocaleString('en-IN')}
 </div>
 </td>
 <td className="px-6 py-4 whitespace-nowrap">
 {listing.status === 'active' ? (
 <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 ">
 Active
 </span>
 ) : (
 <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800 ">
 Draft
 </span>
 )}
 </td>
 <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
 <div className="flex justify-end space-x-2">
 <Link href={`/vendor/listings/${listing.id}`} className="text-gray-500 hover:text-stone-900 p-2 hover:bg-stone-100 rounded-lg transition-colors">
 <Edit2 className="h-4 w-4" />
 </Link>
 <button
 onClick={() => confirmDelete(listing.id)}
 className="text-gray-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors"
 >
 <Trash2 className="h-4 w-4" />
 </button>
 </div>
 </td>
 </tr>
 ))
 )}
 </tbody>
 </table>
 </div>
 </div>

 {/* Delete Confirmation Modal */}
 {deleteModalOpen && (
 <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
 <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
 <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setDeleteModalOpen(false)}></div>
 <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
 <div className="inline-block align-bottom bg-white rounded-xl px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full sm:p-6">
 <div>
 <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 ">
 <AlertTriangle className="h-6 w-6 text-red-600 " aria-hidden="true" />
 </div>
 <div className="mt-3 text-center sm:mt-5">
 <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
 Delete Listing
 </h3>
 <div className="mt-2">
 <p className="text-sm text-gray-500">
 Are you sure you want to delete this listing? This action cannot be undone and will remove all associated images and data.
 </p>
 </div>
 </div>
 </div>
 <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
 <button
 type="button"
 onClick={executeDelete}
 className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none sm:col-start-2 sm:text-sm"
 >
 Delete
 </button>
 <button
 type="button"
 onClick={() => setDeleteModalOpen(false)}
 className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-200 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:col-start-1 sm:text-sm"
 >
 Cancel
 </button>
 </div>
 </div>
 </div>
 </div>
 )}
 </div>
 );
}
