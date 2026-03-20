
import React, { useState } from 'react';
import {
    LayoutDashboard, Users, Package, CreditCard, AlertTriangle,
    TrendingUp, TrendingDown, Calendar, Clock, CheckCircle2, XCircle,
    ShieldCheck, ShieldAlert, Eye, MoreVertical, Filter, Search,
    IndianRupee, Star, MessageCircle, ChevronRight, Download, RefreshCw,
    Camera, Image as ImageIcon, Plus, Trash2, Edit
} from 'lucide-react';
import { UserRole, VendorVerificationStatus, BookingStatus } from '../types';

interface AdminDashboardProps {
    userRole: UserRole;
}

// Mock Admin Data
const MOCK_STATS = {
    totalBookings: 1247,
    bookingsChange: 12.5,
    activeVendors: 342,
    vendorsChange: 8.3,
    pendingTokens: 89,
    totalTokenValue: 2450000,
    openDisputes: 7,
    disputesChange: -22.1
};

const MOCK_RECENT_BOOKINGS = [
    { id: 'B001', vendor: 'The Grand Emerald', customer: 'Priya Sharma', date: '2025-12-25', amount: 150000, token: 22500, status: BookingStatus.VendorConfirmed },
    { id: 'B002', vendor: 'Pixel Perfect Stories', customer: 'Rahul Mehta', date: '2025-12-30', amount: 80000, token: 12000, status: BookingStatus.TokenPaid },
    { id: 'B003', vendor: 'Celebration Delights', customer: 'Anita Desai', date: '2026-01-05', amount: 120000, token: 18000, status: BookingStatus.TokenPaid },
    { id: 'B004', vendor: 'Divine Decorators', customer: 'Vikram Singh', date: '2026-01-10', amount: 45000, token: 6750, status: BookingStatus.TokenPaid },
];

const MOCK_PENDING_VENDORS = [
    { id: 'V001', name: 'Royal Banquets', category: 'Venues', city: 'Delhi NCR', submittedAt: '2025-12-01', documents: 4 },
    { id: 'V002', name: 'Shutter Magic', category: 'Photographers', city: 'Mumbai', submittedAt: '2025-12-02', documents: 3 },
    { id: 'V003', name: 'Ethnic Caterers', category: 'Catering', city: 'Bangalore', submittedAt: '2025-12-03', documents: 5 },
];

const MOCK_DISPUTES = [
    { id: 'D001', booking: 'B089', type: 'Refund Request', customer: 'Sneha Kapoor', vendor: 'Flash Events', amount: 15000, status: 'open', priority: 'high' },
    { id: 'D002', booking: 'B076', type: 'Service Complaint', customer: 'Arun Joshi', vendor: 'Star Decorators', amount: 8000, status: 'in_review', priority: 'medium' },
];

type TabType = 'overview' | 'bookings' | 'vendors' | 'tokens' | 'disputes' | 'inspiration';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ userRole }) => {
    const [activeTab, setActiveTab] = useState<TabType>('overview');

    // Access control
    if (userRole !== UserRole.Admin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <ShieldAlert size={48} className="text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h2>
                    <p className="text-slate-500">You don't have permission to access this page.</p>
                </div>
            </div>
        );
    }

    const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
        { id: 'bookings', label: 'Bookings', icon: <Calendar size={18} /> },
        { id: 'vendors', label: 'Vendors', icon: <Users size={18} /> },
        { id: 'tokens', label: 'Tokens', icon: <CreditCard size={18} /> },
        { id: 'disputes', label: 'Disputes', icon: <AlertTriangle size={18} /> },
        { id: 'inspiration', label: 'Inspiration', icon: <Camera size={18} /> },
    ];

    const getStatusBadge = (status: BookingStatus) => {
        const styles: Record<BookingStatus, string> = {
            [BookingStatus.TokenPaid]: 'bg-violet-50 text-violet-600 border-violet-100',
            [BookingStatus.VendorConfirmed]: 'bg-blue-50 text-blue-600 border-blue-100',
            [BookingStatus.FinalPaymentPending]: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-100',
            [BookingStatus.EventDay]: 'bg-orange-50 text-orange-600 border-orange-100',
            [BookingStatus.Completed]: 'bg-green-50 text-green-600 border-green-100',
            [BookingStatus.Cancelled]: 'bg-red-50 text-red-600 border-red-100',
            [BookingStatus.Disputed]: 'bg-yellow-50 text-yellow-600 border-yellow-100',
        };
        return styles[status] || 'bg-slate-50 text-slate-600 border-slate-100';
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <div className="bg-slate-900 text-white px-8 py-6">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                        <p className="text-white/60 text-sm">Manage bookings, vendors, and platform operations</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-all">
                            <RefreshCw size={18} />
                        </button>
                        <button className="flex items-center gap-2 bg-violet-600 px-5 py-3 rounded-xl font-bold text-sm hover:bg-violet-700 transition-all">
                            <Download size={16} /> Export Report
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white border-b border-slate-100 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-8">
                    <div className="flex gap-8">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 py-5 px-2 border-b-2 transition-all text-sm font-bold ${activeTab === tab.id
                                        ? 'border-violet-600 text-violet-600'
                                        : 'border-transparent text-slate-400 hover:text-slate-600'
                                    }`}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-8 py-8">
                {activeTab === 'overview' && (
                    <div className="space-y-8">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                                        <Calendar size={24} />
                                    </div>
                                    <span className={`flex items-center gap-1 text-xs font-bold ${MOCK_STATS.bookingsChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {MOCK_STATS.bookingsChange > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                        {Math.abs(MOCK_STATS.bookingsChange)}%
                                    </span>
                                </div>
                                <div className="text-3xl font-black text-slate-900">{MOCK_STATS.totalBookings.toLocaleString()}</div>
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Bookings</div>
                            </div>

                            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-green-50 rounded-xl text-green-600">
                                        <Users size={24} />
                                    </div>
                                    <span className="flex items-center gap-1 text-xs font-bold text-green-600">
                                        <TrendingUp size={14} />
                                        {MOCK_STATS.vendorsChange}%
                                    </span>
                                </div>
                                <div className="text-3xl font-black text-slate-900">{MOCK_STATS.activeVendors}</div>
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Vendors</div>
                            </div>

                            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-violet-50 rounded-xl text-violet-600">
                                        <CreditCard size={24} />
                                    </div>
                                    <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2 py-1 rounded-full">
                                        {MOCK_STATS.pendingTokens} pending
                                    </span>
                                </div>
                                <div className="text-3xl font-black text-slate-900">₹{(MOCK_STATS.totalTokenValue / 100000).toFixed(1)}L</div>
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Token Value</div>
                            </div>

                            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-orange-50 rounded-xl text-orange-600">
                                        <AlertTriangle size={24} />
                                    </div>
                                    <span className="flex items-center gap-1 text-xs font-bold text-green-600">
                                        <TrendingDown size={14} />
                                        {Math.abs(MOCK_STATS.disputesChange)}%
                                    </span>
                                </div>
                                <div className="text-3xl font-black text-slate-900">{MOCK_STATS.openDisputes}</div>
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Open Disputes</div>
                            </div>
                        </div>

                        {/* Recent Bookings & Pending Vendors */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Recent Bookings */}
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                                    <h3 className="font-bold text-slate-900">Recent Bookings</h3>
                                    <button className="text-xs font-bold text-violet-600 hover:underline">View All</button>
                                </div>
                                <div className="divide-y divide-slate-50">
                                    {MOCK_RECENT_BOOKINGS.slice(0, 4).map(booking => (
                                        <div key={booking.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50">
                                            <div>
                                                <div className="font-bold text-slate-900 text-sm">{booking.vendor}</div>
                                                <div className="text-xs text-slate-400">{booking.customer} • {booking.date}</div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-bold text-slate-900">₹{booking.token.toLocaleString()}</div>
                                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${getStatusBadge(booking.status)}`}>
                                                    {booking.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Pending Vendors */}
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                                    <h3 className="font-bold text-slate-900">Pending Vendor Approvals</h3>
                                    <span className="bg-orange-50 text-orange-600 text-xs font-bold px-3 py-1 rounded-full">
                                        {MOCK_PENDING_VENDORS.length} pending
                                    </span>
                                </div>
                                <div className="divide-y divide-slate-50">
                                    {MOCK_PENDING_VENDORS.map(vendor => (
                                        <div key={vendor.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50">
                                            <div>
                                                <div className="font-bold text-slate-900 text-sm">{vendor.name}</div>
                                                <div className="text-xs text-slate-400">{vendor.category} • {vendor.city}</div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <button className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">
                                                    <CheckCircle2 size={16} />
                                                </button>
                                                <button className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                                                    <XCircle size={16} />
                                                </button>
                                                <button className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-slate-100 transition-colors">
                                                    <Eye size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Open Disputes */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                                <h3 className="font-bold text-slate-900">Open Disputes</h3>
                                <button className="text-xs font-bold text-violet-600 hover:underline">View All</button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            <th className="text-left text-[9px] font-black uppercase tracking-widest text-slate-400 px-6 py-3">ID</th>
                                            <th className="text-left text-[9px] font-black uppercase tracking-widest text-slate-400 px-6 py-3">Type</th>
                                            <th className="text-left text-[9px] font-black uppercase tracking-widest text-slate-400 px-6 py-3">Customer</th>
                                            <th className="text-left text-[9px] font-black uppercase tracking-widest text-slate-400 px-6 py-3">Vendor</th>
                                            <th className="text-left text-[9px] font-black uppercase tracking-widest text-slate-400 px-6 py-3">Amount</th>
                                            <th className="text-left text-[9px] font-black uppercase tracking-widest text-slate-400 px-6 py-3">Priority</th>
                                            <th className="text-left text-[9px] font-black uppercase tracking-widest text-slate-400 px-6 py-3">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {MOCK_DISPUTES.map(dispute => (
                                            <tr key={dispute.id} className="hover:bg-slate-50">
                                                <td className="px-6 py-4 text-sm font-bold text-slate-900">{dispute.id}</td>
                                                <td className="px-6 py-4 text-sm text-slate-600">{dispute.type}</td>
                                                <td className="px-6 py-4 text-sm text-slate-600">{dispute.customer}</td>
                                                <td className="px-6 py-4 text-sm text-slate-600">{dispute.vendor}</td>
                                                <td className="px-6 py-4 text-sm font-bold text-slate-900">₹{dispute.amount.toLocaleString()}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${dispute.priority === 'high' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                                                        }`}>
                                                        {dispute.priority}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button className="text-violet-600 hover:underline text-sm font-bold">Review</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'bookings' && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
                        <Calendar size={48} className="text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Bookings Management</h3>
                        <p className="text-slate-500">Full booking management interface coming soon...</p>
                    </div>
                )}

                {activeTab === 'vendors' && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
                        <Users size={48} className="text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Vendor Management</h3>
                        <p className="text-slate-500">Full vendor approval interface coming soon...</p>
                    </div>
                )}

                {activeTab === 'tokens' && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
                        <CreditCard size={48} className="text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Token Management</h3>
                        <p className="text-slate-500">Token tracking and reconciliation coming soon...</p>
                    </div>
                )}

                {activeTab === 'disputes' && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
                        <AlertTriangle size={48} className="text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Dispute Resolution</h3>
                        <p className="text-slate-500">Full dispute management coming soon...</p>
                    </div>
                )}

                {activeTab === 'inspiration' && (
                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">Inspiration Campaigns</h3>
                                <p className="text-slate-500 text-sm">Manage the dynamic hero section and featured spotlights.</p>
                            </div>
                            <button className="flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-violet-700 transition-colors shadow-sm">
                                <Plus size={16} /> New Campaign
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[
                                { title: 'Trending This Season', subtitle: 'Winter Wedding Essentials', filter: 'Wedding', status: 'Active' },
                                { title: 'Exclusive Curations', subtitle: 'Pastel Baby Showers', filter: 'Baby Shower', status: 'Draft' }
                            ].map((campaign, idx) => (
                                <div key={idx} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col transition-all hover:shadow-md hover:-translate-y-1">
                                    <div className="h-40 bg-slate-100 flex items-center justify-center relative">
                                        <ImageIcon size={32} className="text-slate-300" />
                                        <div className={`absolute top-4 right-4 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${campaign.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>
                                            {campaign.status}
                                        </div>
                                    </div>
                                    <div className="p-6 flex-grow">
                                        <div className="text-xs font-bold tracking-widest uppercase text-violet-600 mb-2">{campaign.title}</div>
                                        <h4 className="font-bold text-slate-900 text-lg mb-2">{campaign.subtitle}</h4>
                                        <p className="text-sm text-slate-500 mb-4 flex items-center gap-2">Filter applied: <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700 font-semibold">{campaign.filter}</span></p>
                                    </div>
                                    <div className="px-5 py-3 border-t border-slate-100 flex justify-end gap-2 bg-slate-50/50">
                                        <button className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"><Edit size={16} /></button>
                                        <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
