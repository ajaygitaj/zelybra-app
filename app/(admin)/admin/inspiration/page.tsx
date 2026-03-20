'use client';

import { useState } from 'react';
import { Plus, Trash2, Edit, X, CheckCircle, ShieldAlert, Sparkles, Image as ImageIcon, Video, MoreHorizontal, User } from 'lucide-react';

const INITIAL_SPOTLIGHTS = [
    { id: 's1', title: 'Sabyasachi 2026', image: 'https://images.unsplash.com/photo-1583482565650-70f90750fcfa?w=200', isSponsored: true, status: 'Active' },
    { id: 's2', title: 'Trending Mehendi', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=200', isSponsored: false, status: 'Active' },
    { id: 's3', title: 'Flash Deal: Goa', image: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=200', isSponsored: true, status: 'Draft' },
];

const INITIAL_MODERATION_QUEUE = [
    {
        id: 'q1',
        author: { name: 'Priya & Rahul', type: 'User' },
        media: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400',
        isVideo: false,
        caption: 'Our fairytale setup in Jaipur couldn\'t have been better. The floral mandap was a dream!',
        submittedAt: '2 hours ago',
        vendorsTagged: 2
    },
    {
        id: 'q2',
        author: { name: 'Lens & Light', type: 'Vendor' },
        media: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400',
        isVideo: true,
        caption: 'Behind the scenes of the most beautiful Sangeet entry! 💃✨',
        submittedAt: '5 hours ago',
        vendorsTagged: 1
    }
];

export default function InspirationAdminPage() {
    const [activeTab, setActiveTab] = useState<'spotlights' | 'moderation'>('spotlights');
    
    // Spotlight State
    const [spotlights, setSpotlights] = useState(INITIAL_SPOTLIGHTS);
    const [showSpotlightModal, setShowSpotlightModal] = useState(false);
    const [newSpotlight, setNewSpotlight] = useState({ title: '', image: '', isSponsored: false, status: 'Draft' });

    // Moderation State
    const [moderationQueue, setModerationQueue] = useState(INITIAL_MODERATION_QUEUE);

    const handleCreateSpotlight = () => {
        if (!newSpotlight.title) return;
        const mockImage = newSpotlight.image || 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=200';
        setSpotlights([...spotlights, { ...newSpotlight, image: mockImage, id: `s${Date.now()}` }]);
        setShowSpotlightModal(false);
        setNewSpotlight({ title: '', image: '', isSponsored: false, status: 'Draft' });
    };

    const handleApprove = (id: string) => {
        setModerationQueue(moderationQueue.filter(q => q.id !== id));
        // In reality, this would make an API call changing post status to 'published'
    };

    const handleReject = (id: string) => {
        setModerationQueue(moderationQueue.filter(q => q.id !== id));
        // Soft delete or flag post
    };

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold font-display text-slate-900">Inspiration Engine</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage Monetization Spotlights and Moderate User-Generated Content.</p>
                </div>
                {activeTab === 'spotlights' && (
                    <button 
                        onClick={() => setShowSpotlightModal(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        <Plus size={18} /> New Spotlight
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-slate-200">
                <button 
                    onClick={() => setActiveTab('spotlights')}
                    className={`pb-3 text-sm font-bold border-b-2 transition-all ${
                        activeTab === 'spotlights' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                    Spotlight Stories
                </button>
                <button 
                    onClick={() => setActiveTab('moderation')}
                    className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
                        activeTab === 'moderation' ? 'border-pink-600 text-pink-600' : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                    UGC Moderation 
                    {moderationQueue.length > 0 && (
                        <span className="bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full text-[10px]">{moderationQueue.length}</span>
                    )}
                </button>
            </div>

            {/* TAB CONTENT: SPOTLIGHTS */}
            {activeTab === 'spotlights' && (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {spotlights.map((spotlight) => (
                        <div key={spotlight.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col items-center text-center relative hover:shadow-md transition-shadow">
                            <div className="absolute top-3 right-3 flex gap-1">
                                <button className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md"><Edit size={14} /></button>
                                <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md"><Trash2 size={14} /></button>
                            </div>
                            
                            <div className={`w-20 h-20 rounded-full p-1 mb-4 ${
                                spotlight.isSponsored ? 'bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600' : 'bg-slate-200'
                            }`}>
                                <img src={spotlight.image} alt={spotlight.title} className="w-full h-full rounded-full object-cover border-2 border-white" />
                            </div>
                            
                            <h4 className="font-bold text-slate-900 mb-1 leading-tight">{spotlight.title}</h4>
                            
                            <div className="flex items-center justify-center gap-2 mt-2">
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                                    spotlight.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                                }`}>
                                    {spotlight.status}
                                </span>
                                {spotlight.isSponsored && (
                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-700 flex items-center gap-1">
                                        <Sparkles size={10} /> Ad
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* TAB CONTENT: MODERATION QUEUE */}
            {activeTab === 'moderation' && (
                <div className="space-y-4">
                    {moderationQueue.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
                            <ShieldAlert size={48} className="mx-auto text-slate-200 mb-4" />
                            <h3 className="text-xl font-bold text-slate-800">Queue is Clear</h3>
                            <p className="text-slate-500 text-sm mt-1">All user-generated posts have been reviewed!</p>
                        </div>
                    ) : (
                        moderationQueue.map((post) => (
                            <div key={post.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row overflow-hidden">
                                <div className="w-full sm:w-64 h-48 sm:h-auto bg-slate-100 relative flex-shrink-0">
                                    <img src={post.media} alt="Post preview" className="w-full h-full object-cover" />
                                    {post.isVideo && (
                                        <div className="absolute top-2 right-2 bg-black/50 text-white rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase flex items-center gap-1">
                                            <Video size={10} /> Reel
                                        </div>
                                    )}
                                </div>
                                <div className="p-6 flex-grow flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                                                    <User size={14} className="text-slate-400" />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-slate-900 flex items-center gap-1">
                                                        {post.author.name}
                                                        {post.author.type === 'Vendor' && <Sparkles size={12} className="text-pink-500 fill-pink-500" />}
                                                    </div>
                                                    <div className="text-[10px] text-slate-500">{post.submittedAt}</div>
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-slate-100 text-slate-600 rounded">
                                                Tags: {post.vendorsTagged}
                                            </div>
                                        </div>
                                        <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl italic">
                                            "{post.caption}"
                                        </p>
                                    </div>
                                    <div className="flex gap-3 justify-end mt-6 border-t border-slate-100 pt-4">
                                        <button 
                                            onClick={() => handleReject(post.id)}
                                            className="px-6 py-2 rounded-xl text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                                        >
                                            Reject Content
                                        </button>
                                        <button 
                                            onClick={() => handleApprove(post.id)}
                                            className="px-6 py-2 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors flex items-center gap-2"
                                        >
                                            <CheckCircle size={16} /> Approve & Publish
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* New Spotlight Modal */}
            {showSpotlightModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowSpotlightModal(false)} />
                    <div className="relative bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center text-center">
                            <h3 className="text-xl font-bold font-display text-slate-900 w-full">Create Spotlight</h3>
                        </div>
                        <div className="p-6 space-y-5">
                            <div className="flex justify-center mb-6">
                                <div className="w-24 h-24 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors">
                                    <ImageIcon size={24} className="text-slate-400" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Short Title (12 chars max)</label>
                                <input 
                                    type="text" 
                                    placeholder="e.g., Sabyasachi" 
                                    value={newSpotlight.title}
                                    onChange={e => setNewSpotlight({...newSpotlight, title: e.target.value.substring(0, 15)})}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl border border-amber-100">
                                <div>
                                    <div className="text-sm font-bold text-amber-900 flex items-center gap-1.5"><Sparkles size={14}/> Sponsored Post</div>
                                    <div className="text-[10px] text-amber-700 mt-0.5">Turns ring color to gradient</div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" checked={newSpotlight.isSponsored} onChange={e => setNewSpotlight({...newSpotlight, isSponsored: e.target.checked})} />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                                </label>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Visibility</label>
                                <select 
                                    value={newSpotlight.status}
                                    onChange={e => setNewSpotlight({...newSpotlight, status: e.target.value})}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
                                >
                                    <option value="Draft">Draft</option>
                                    <option value="Active">Publish Immediately</option>
                                </select>
                            </div>
                        </div>
                        <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                            <button 
                                onClick={() => setShowSpotlightModal(false)}
                                className="flex-1 py-3 rounded-xl text-sm font-bold text-slate-600 border border-slate-200 hover:bg-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleCreateSpotlight}
                                disabled={!newSpotlight.title}
                                className="flex-[2] py-3 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                Publish
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
