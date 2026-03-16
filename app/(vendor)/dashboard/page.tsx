import Link from 'next/link';
import { CalendarDays, DollarSign, List, Star, TrendingUp } from 'lucide-react';

export default function VendorDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">Vendor Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back! Here's an overview of your business.</p>
        </div>
        <Link 
          href="/vendor/listings/new" 
          className="mt-4 sm:mt-0 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors shadow-sm"
        >
          Create New Listing
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Earnings</h3>
            <div className="p-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-4 text-gray-900 dark:text-white">₹ 1,45,000</p>
          <div className="flex items-center mt-2 text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-green-500 font-medium">+12%</span>
            <span className="text-gray-400 ml-2">from last month</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Active Bookings</h3>
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-lg">
              <CalendarDays className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-4 text-gray-900 dark:text-white">8</p>
          <Link href="/vendor/bookings" className="text-sm text-purple-600 hover:text-purple-700 font-medium mt-2 inline-block">
            View all bookings →
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Active Listings</h3>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
              <List className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-4 text-gray-900 dark:text-white">3</p>
          <Link href="/vendor/listings" className="text-sm text-blue-600 hover:text-blue-700 font-medium mt-2 inline-block">
            Manage listings →
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Average Rating</h3>
            <div className="p-2 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 rounded-lg">
              <Star className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-4 text-gray-900 dark:text-white">4.8</p>
          <div className="flex items-center mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} className={`w-4 h-4 ${star <= 4 ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} />
            ))}
            <span className="text-sm text-gray-400 ml-2">(42 reviews)</span>
          </div>
        </div>
      </div>

      {/* Recent Bookings Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mt-8">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <h2 className="font-semibold text-gray-900 dark:text-white">Recent Booking Requests</h2>
          <Link href="/vendor/bookings" className="text-sm font-medium text-purple-600 hover:text-purple-700">View All</Link>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-700 dark:text-purple-300 font-semibold">
                AK
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Ananya & Karan - Wedding</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Nov 24, 2026 • 500 Guests</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                Pending Approval
              </span>
              <button className="text-sm font-medium text-purple-600 hover:text-purple-700">Review</button>
            </div>
          </div>
          <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-700 dark:text-blue-300 font-semibold">
                TC
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">TechCorp Annual Gala</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Dec 12, 2026 • 200 Guests</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                Token Paid
              </span>
              <button className="text-sm font-medium text-purple-600 hover:text-purple-700">Details</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
