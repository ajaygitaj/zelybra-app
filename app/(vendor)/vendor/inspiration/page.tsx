'use client';

import { useState } from 'react';
import { Camera, Image as ImageIcon, Upload, X, CheckCircle, Search, TrendingUp, Grid, List, Bookmark, Sparkles, Video, MessageCircle, Tag } from 'lucide-react';
import { CELEBRATION_TYPES } from '@/constants';
import type { CelebrationType } from '@/types';

// Mock Vendor Portfolio Data
const INITIAL_PORTFOLIOS = [
    {
        id: 'p1',
        title: 'Sunset Beach Wedding at Taj Goa',
        type: 'wedding',
        city: 'Goa',
        views: 1250,
        saves: 85,
        inquiries: 12,
        status: 'published',
        date: '2025-11-20',
        isVideo: false
    },
    {
        id: 'p2',
        title: 'Pastel Floral Setup for Mehendi',
        type: 'wedding',
        city: 'Mumbai',
        views: 430,
        saves: 22,
        inquiries: 3,
        status: 'pending',
        date: '2026-01-15',
        isVideo: true
    }
];

export default function VendorInspirationPage() {
    const [portfolios, setPortfolios] = useState(INITIAL_PORTFOLIOS);
    const [showUploadModal, setShowUploadModal] = useState(false);
    
    // Upload Form State
    const [submitForm, setSubmitForm] = useState({
        title: '',
        celebrationType: '' as CelebrationType | '',
        city: '',
        description: '',
        mediaType: 'image' as 'image' | 'video',
        images: [] as string[],
        videoUrl: '',
        taggedVendors: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    const handleMediaUpload = () => {
        if (submitForm.mediaType === 'image') {
            const mockImg = 'https://images.unsplash.com/photo-1519741497674-611481863552?w=200';
            if (submitForm.images.length < 10) {
                setSubmitForm({ ...submitForm, images: [...submitForm.images, mockImg] });
            }
        } else {
            setSubmitForm({ ...submitForm, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' });
        }
    };

    const handleSubmit = () => {
        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitSuccess(true);
            setPortfolios([{
                id: `p${Date.now()}`,
                title: submitForm.title,
                type: submitForm.celebrationType,
                city: submitForm.city,
                views: 0,
                saves: 0,
                inquiries: 0,
                status: 'pending',
                date: new Date().toISOString().split('T')[0],
                isVideo: submitForm.mediaType === 'video'
            }, ...portfolios]);
        }, 1500);
    };

    const closeModal = () => {
        setShowUploadModal(false);
        setSubmitSuccess(false);
        setSubmitForm({ title: '', celebrationType: '', city: '', description: '', mediaType: 'image', images: [], videoUrl: '', taggedVendors: '' });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-display text-stone-900 mb-1">Portfolio & Inspiration</h1>
                    <p className="text-sm text-stone-500">Upload your best work to get discovered by future clients.</p>
                </div>
                <button 
                    onClick={() => setShowUploadModal(true)}
                    className="flex items-center gap-2 bg-pink-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-pink-700 transition-colors shadow-sm shadow-pink-200"
                >
                    <Upload size={16} /> Upload New Work
                </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                        <div className="text-xs font-bold text-stone-400 uppercase tracking-widest">Total Views</div>
                        <TrendingUp size={16} className="text-emerald-500" />
                    </div>
                    <div>
                        <div className="text-3xl font-black text-stone-900">1,680</div>
                        <div className="text-[10px] font-semibold text-emerald-600 mt-1">+12% this week</div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                        <div className="text-xs font-bold text-stone-400 uppercase tracking-widest">Post Saves</div>
                        <Bookmark size={16} className="text-pink-500" />
                    </div>
                    <div>
                        <div className="text-3xl font-black text-stone-900">107</div>
                        <div className="text-[10px] font-semibold text-stone-500 mt-1">Users saved to moodboards</div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-pink-200 shadow-sm shadow-pink-100 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-pink-100 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none" />
                    <div className="flex items-center justify-between mb-2 relative z-10">
                        <div className="text-xs font-bold text-pink-600 uppercase tracking-widest">Direct Inquiries</div>
                        <MessageCircle size={16} className="text-pink-600 fill-pink-600" />
                    </div>
                    <div className="relative z-10">
                        <div className="text-3xl font-black text-stone-900">15</div>
                        <div className="text-[10px] font-semibold text-stone-500 mt-1">Leads from Inspiration Tab</div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-stone-900 to-stone-800 p-5 rounded-2xl border border-stone-700 shadow-sm text-white relative overflow-hidden flex flex-col justify-center">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles size={16} className="text-pink-400" />
                            <div className="text-xs font-bold text-white/60 uppercase tracking-widest">Algorithm Tip</div>
                        </div>
                        <p className="text-xs text-stone-300 font-medium line-clamp-3">Tagging multiple vendors in your posts increases reach by 40% and boosts your overall discoverability.</p>
                    </div>
                </div>
            </div>

            {/* List of Portfolios */}
            <div className="bg-white border border-stone-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-stone-100 flex justify-between items-center">
                    <h3 className="font-bold text-stone-900">Your Uploads</h3>
                    <div className="flex gap-2">
                        <button className="p-2 bg-stone-50 text-stone-500 rounded-lg"><Grid size={16}/></button>
                        <button className="p-2 bg-stone-100 text-stone-800 rounded-lg"><List size={16}/></button>
                    </div>
                </div>
                
                {portfolios.length > 0 ? (
                    <div className="divide-y divide-stone-100">
                        {portfolios.map(post => (
                            <div key={post.id} className="p-6 flex flex-col sm:flex-row gap-6 items-center hover:bg-stone-50 transition-colors">
                                <div className="w-full sm:w-32 h-24 bg-stone-100 rounded-xl flex-shrink-0 flex items-center justify-center border border-stone-200 relative overflow-hidden">
                                    {post.isVideo ? (
                                        <>
                                            <Video className="text-stone-300 z-10" size={32} />
                                            <div className="absolute top-1 right-1 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded backdrop-blur-sm z-10">Reel</div>
                                        </>
                                    ) : (
                                        <ImageIcon className="text-stone-300 z-10" size={32} />
                                    )}
                                </div>
                                <div className="flex-grow text-center sm:text-left">
                                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                                            post.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                        }`}>
                                            {post.status}
                                        </span>
                                        <span className="text-xs font-semibold text-stone-400">{post.date}</span>
                                    </div>
                                    <h4 className="font-bold text-stone-900 text-lg mb-1">{post.title}</h4>
                                    <div className="text-sm text-stone-500 flex items-center justify-center sm:justify-start gap-4">
                                        <span className="capitalize">{post.type}</span>
                                        <span>•</span>
                                        <span>{post.city}</span>
                                    </div>
                                </div>
                                <div className="flex sm:flex-col items-center gap-6 sm:gap-2 text-center sm:text-right w-full sm:w-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                                    <div className="flex gap-4 sm:gap-8 justify-around w-full sm:w-auto">
                                        <div>
                                            <div className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Views</div>
                                            <div className="font-bold text-stone-800">{post.views.toLocaleString()}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Saves</div>
                                            <div className="font-bold text-stone-800">{post.saves}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold text-pink-600 uppercase tracking-widest">Leads</div>
                                            <div className="font-bold text-stone-800">{post.inquiries}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-stone-100">
                            <Camera className="text-stone-400" size={24} />
                        </div>
                        <h4 className="text-lg font-bold text-stone-900 mb-2">No uploads yet</h4>
                        <p className="text-stone-500 max-w-sm mx-auto mb-6">Start sharing your best work to attract more clients and grow your business.</p>
                        <button 
                            onClick={() => setShowUploadModal(true)}
                            className="text-pink-600 font-semibold text-sm hover:underline"
                        >
                            Upload your first portfolio
                        </button>
                    </div>
                )}
            </div>

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={closeModal} />
                    <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="sticky top-0 bg-white border-b border-stone-100 p-6 flex justify-between items-center z-10">
                            <div>
                                <h3 className="text-xl font-bold font-display text-stone-900">Upload to Inspiration Gallery</h3>
                                <p className="text-sm text-stone-500">This will be visible on the main Zelybra platform</p>
                            </div>
                            <button onClick={closeModal} className="p-2 bg-stone-50 hover:bg-stone-100 rounded-full transition-colors text-stone-500 hover:text-stone-800">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="p-6 sm:p-8">
                            {submitSuccess ? (
                                <div className="text-center py-10">
                                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <CheckCircle size={40} className="text-emerald-600" />
                                    </div>
                                    <h3 className="text-2xl font-display font-bold text-stone-900 mb-3">Post Submitted!</h3>
                                    <p className="text-stone-500 mb-8 max-w-sm mx-auto">
                                        Your post has been submitted successfully. It is currently under review by our moderation team and will hit the Inspiration Feed soon.
                                    </p>
                                    <button 
                                        onClick={closeModal}
                                        className="bg-stone-900 text-white font-bold py-3 px-8 rounded-xl hover:bg-stone-800 transition-colors"
                                    >
                                        Done
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Media Type Selector */}
                                    <div className="flex gap-4 border-b border-stone-100 pb-4">
                                        <button 
                                            onClick={() => setSubmitForm({...submitForm, mediaType: 'image'})}
                                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-bold transition-all ${
                                                submitForm.mediaType === 'image' ? 'border-pink-600 bg-pink-50 text-pink-700' : 'border-stone-100 bg-white text-stone-500 hover:bg-stone-50'
                                            }`}
                                        >
                                            <ImageIcon size={18} /> Image Gallery
                                        </button>
                                        <button 
                                            onClick={() => setSubmitForm({...submitForm, mediaType: 'video'})}
                                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-bold transition-all ${
                                                submitForm.mediaType === 'video' ? 'border-pink-600 bg-pink-50 text-pink-700' : 'border-stone-100 bg-white text-stone-500 hover:bg-stone-50'
                                            }`}
                                        >
                                            <Video size={18} /> Vertical Reel
                                        </button>
                                    </div>

                                    {/* Media Uploader */}
                                    <div className="space-y-3">
                                        <label className="block text-sm font-bold text-stone-700">Upload Media</label>
                                        <div 
                                            onClick={handleMediaUpload}
                                            className="border-2 border-dashed border-stone-200 rounded-2xl p-10 text-center bg-stone-50/50 hover:bg-pink-50/50 hover:border-pink-200 transition-colors cursor-pointer group"
                                        >
                                            <div className="w-14 h-14 bg-white shadow-sm border border-stone-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                                                <Upload size={24} className="text-stone-400 group-hover:text-pink-500 transition-colors" />
                                            </div>
                                            <div className="text-base font-bold text-stone-700 mb-1 group-hover:text-pink-700">Click to upload</div>
                                            <div className="text-sm text-stone-500">
                                                {submitForm.mediaType === 'video' ? 'MP4, MOV up to 100MB (Portrait)' : 'JPG, PNG up to 10MB each (Max 10)'}
                                            </div>
                                        </div>
                                        
                                        {submitForm.mediaType === 'image' && submitForm.images.length > 0 && (
                                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 pt-2">
                                                {submitForm.images.map((img, i) => (
                                                    <div key={i} className="aspect-square bg-stone-100 rounded-xl overflow-hidden relative group border border-stone-200 shadow-sm">
                                                        <img src={img} className="w-full h-full object-cover" alt="Preview" />
                                                        <button 
                                                            className="absolute top-1.5 right-1.5 p-1.5 bg-black/60 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSubmitForm({
                                                                    ...submitForm,
                                                                    images: submitForm.images.filter((_, idx) => idx !== i)
                                                                });
                                                            }}
                                                        >
                                                            <X size={12} strokeWidth={3} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {submitForm.mediaType === 'video' && submitForm.videoUrl && (
                                            <div className="w-full max-w-[200px] aspect-[9/16] bg-black rounded-xl overflow-hidden relative mx-auto mt-4 border border-stone-200 shadow-sm">
                                                <video src={submitForm.videoUrl} className="w-full h-full object-cover" controls />
                                                <button 
                                                    className="absolute top-2 right-2 p-1.5 bg-black/60 backdrop-blur-md rounded-full text-white hover:bg-red-500"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSubmitForm({ ...submitForm, videoUrl: '' });
                                                    }}
                                                >
                                                    <X size={12} strokeWidth={3} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-5">
                                        <div>
                                            <label className="block text-sm font-bold text-stone-700 mb-2">Caption / Title</label>
                                            <input 
                                                type="text" 
                                                placeholder="Write a catchy caption... e.g., Sunset Vows 🌅💍"
                                                value={submitForm.title}
                                                onChange={e => setSubmitForm({...submitForm, title: e.target.value})}
                                                className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                                            />
                                        </div>
                                        
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                            <div>
                                                <label className="block text-sm font-bold text-stone-700 mb-2">Event Type</label>
                                                <select 
                                                    value={submitForm.celebrationType}
                                                    onChange={e => setSubmitForm({...submitForm, celebrationType: e.target.value as CelebrationType})}
                                                    className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all cursor-pointer"
                                                >
                                                    <option value="">Select event...</option>
                                                    {CELEBRATION_TYPES.map(c => (
                                                        <option key={c.type} value={c.type}>{c.label}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-stone-700 mb-2">Location/City</label>
                                                <input 
                                                    type="text" 
                                                    placeholder="e.g., Goa"
                                                    value={submitForm.city}
                                                    onChange={e => setSubmitForm({...submitForm, city: e.target.value})}
                                                    className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-stone-700 mb-2">Caption Story <span className="text-stone-400 font-normal">(Optional)</span></label>
                                            <textarea 
                                                rows={3}
                                                placeholder="Tell couples about the concept, specific elements you used, and what made this setup special..."
                                                value={submitForm.description}
                                                onChange={e => setSubmitForm({...submitForm, description: e.target.value})}
                                                className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all resize-none"
                                            />
                                        </div>
                                        
                                        {/* Vendor Auto-Tagging Field */}
                                        <div className="bg-pink-50/50 border border-pink-100 rounded-xl p-5">
                                            <label className="block text-sm font-bold text-pink-900 mb-1 flex items-center gap-2">
                                                <Tag size={16} /> Credit Collaborators
                                            </label>
                                            <p className="text-xs text-stone-500 mb-3">Tag the venue, photographer, or makeup artist involved in this post to boost network reach.</p>
                                            <div className="relative">
                                                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                                                <input 
                                                    type="text"
                                                    placeholder="Search vendor by name (e.g. Taj Exotica)"
                                                    value={submitForm.taggedVendors}
                                                    onChange={e => setSubmitForm({...submitForm, taggedVendors: e.target.value})}
                                                    className="w-full bg-white border border-stone-200 rounded-xl pl-10 pr-4 py-3 text-sm font-medium outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Tags Info Section */}
                                    <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 flex gap-4">
                                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 text-emerald-600">
                                            <Sparkles size={20} />
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-stone-900 mb-1">Your Profile is Automatically Tagged</div>
                                            <div className="text-xs text-stone-500 leading-relaxed">
                                                Users viewing this post in the Inspiration Feed can click straight to your portfolio and send you an inquiry via the "Message" button.
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-stone-100 flex gap-3">
                                        <button 
                                            onClick={closeModal}
                                            className="flex-1 bg-white border border-stone-200 text-stone-700 font-bold py-3.5 rounded-xl hover:bg-stone-50 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            onClick={handleSubmit}
                                            disabled={!submitForm.title || !submitForm.celebrationType || !submitForm.city || (submitForm.mediaType === 'image' ? submitForm.images.length === 0 : !submitForm.videoUrl) || isSubmitting}
                                            className="flex-[2] bg-pink-600 text-white font-bold py-3.5 rounded-xl hover:bg-pink-700 transition-all shadow-md shadow-pink-200 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
                                        >
                                            {isSubmitting ? 'Posting...' : 'Publish to Feed'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
