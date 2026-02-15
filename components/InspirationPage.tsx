
import React, { useState } from 'react';
import {
    Heart, Camera, Grid, List, Search, Bookmark, MapPin, TrendingUp, Eye,
    X, Upload, CheckCircle, Image as ImageIcon, Sparkles
} from 'lucide-react';
import { CelebrationType, CELEBRATION_LABELS } from '../types';
import { CELEBRATION_TYPES } from '../constants';

interface InspirationPageProps {
    onSelectCelebration?: (type: CelebrationType) => void;
    onViewGallery?: (id: string) => void;
}

const INSPIRATION_GALLERIES = [
    {
        id: 'g1',
        title: 'Romantic Garden Wedding',
        type: CelebrationType.Wedding,
        location: 'Jaipur',
        image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
        views: 12500,
        saves: 890,
        featured: true
    },
    {
        id: 'g2',
        title: 'Magical 50th Birthday',
        type: CelebrationType.Birthday,
        location: 'Mumbai',
        image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80',
        views: 8900,
        saves: 567
    },
    {
        id: 'g3',
        title: 'Elegant Anniversary Dinner',
        type: CelebrationType.Anniversary,
        location: 'Delhi',
        image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80',
        views: 5600,
        saves: 234
    },
    {
        id: 'g4',
        title: 'Bohemian Beach Wedding',
        type: CelebrationType.Wedding,
        location: 'Goa',
        image: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=800&q=80',
        views: 18200,
        saves: 1456,
        featured: true
    },
    {
        id: 'g5',
        title: 'Pastel Baby Shower',
        type: CelebrationType.BabyShower,
        location: 'Bangalore',
        image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
        views: 4300,
        saves: 321
    },
    {
        id: 'g6',
        title: 'Royal Palace Wedding',
        type: CelebrationType.Wedding,
        location: 'Udaipur',
        image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80',
        views: 25600,
        saves: 2100,
        featured: true
    }
];

const TRENDING_STYLES = [
    { id: 's1', name: 'Minimalist', count: 234 },
    { id: 's2', name: 'Bohemian', count: 189 },
    { id: 's3', name: 'Royal Traditional', count: 156 },
    { id: 's4', name: 'Garden Rustic', count: 145 },
    { id: 's5', name: 'Modern Luxury', count: 123 }
];

const InspirationPage: React.FC<InspirationPageProps> = ({ onViewGallery }) => {
    const [selectedType, setSelectedType] = useState<CelebrationType | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchQuery, setSearchQuery] = useState('');

    // Submit Gallery Modal State
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [submitForm, setSubmitForm] = useState({
        title: '',
        celebrationType: '' as CelebrationType | '',
        city: '',
        description: '',
        images: [] as string[]
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    const filteredGalleries = INSPIRATION_GALLERIES.filter(g =>
        (!selectedType || g.type === selectedType) &&
        (!searchQuery || g.title.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const featuredGallery = INSPIRATION_GALLERIES.find(g => g.featured);

    const handleSubmitGallery = () => {
        if (!submitForm.title || !submitForm.celebrationType || !submitForm.city) return;

        setIsSubmitting(true);
        // Simulate submission
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitSuccess(true);
        }, 1500);
    };

    const handleCloseModal = () => {
        setShowSubmitModal(false);
        setSubmitSuccess(false);
        setSubmitForm({ title: '', celebrationType: '', city: '', description: '', images: [] });
    };

    const handleImageUpload = () => {
        // Simulate adding an image
        const mockImages = [
            'https://images.unsplash.com/photo-1519741497674-611481863552?w=200',
            'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=200',
            'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=200'
        ];
        const randomImage = mockImages[Math.floor(Math.random() * mockImages.length)];
        if (submitForm.images.length < 6) {
            setSubmitForm({ ...submitForm, images: [...submitForm.images, randomImage] });
        }
    };

    return (
        <div className="min-h-screen bg-stone-25">
            {/* Hero Section - Consistent with Home/Services */}
            <div className="relative text-white py-12 md:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-0 md:min-h-[60vh] flex flex-col justify-center">
                {/* Dark Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-stone-950 via-purple-950 to-pink-950" />

                {/* Animated Glow Effects */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-fuchsia-600/10 rounded-full blur-[150px]" />

                {/* Subtle Grid Pattern */}
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

                <div className="max-w-7xl mx-auto relative z-10 w-full">
                    <span className="inline-block px-3 py-1 bg-pink-600 rounded-lg text-xs font-medium mb-4">
                        Inspiration Gallery
                    </span>
                    <h1 className="text-3xl md:text-5xl font-display font-bold mb-4 max-w-2xl text-white">
                        Find Your
                        <span className="block bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent">
                            Perfect Style
                        </span>
                    </h1>
                    <p className="text-white/60 text-lg max-w-xl mb-8">
                        Explore real celebrations curated by our community. Get inspired by 10,000+ wedding and event galleries.
                    </p>

                    {/* Stats Row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                        {[
                            { label: 'Galleries', value: '10,000+' },
                            { label: 'Real Celebrations', value: '25,000+' },
                            { label: 'Styles', value: '50+' },
                            { label: 'Cities', value: '100+' }
                        ].map((stat, idx) => (
                            <div key={idx} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-center">
                                <div className="text-base font-bold text-white">{stat.value}</div>
                                <div className="text-[10px] font-medium text-white/40">{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={() => setShowSubmitModal(true)}
                            className="flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:from-pink-500 hover:to-fuchsia-500 text-white px-6 py-3.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-pink-600/30"
                        >
                            <Camera size={18} /> Share Your Story
                        </button>
                        <button className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white px-6 py-3.5 rounded-xl font-medium text-sm hover:bg-white/20 transition-all">
                            Browse Collections
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
                {/* Search & Filter Bar */}
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <div className="flex-grow relative">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                            type="text"
                            placeholder="Search by style, location, or theme..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-pink-600 text-white' : 'bg-white text-stone-400 border border-stone-200'}`}
                        >
                            <Grid size={16} />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-pink-600 text-white' : 'bg-white text-stone-400 border border-stone-200'}`}
                        >
                            <List size={16} />
                        </button>
                    </div>
                </div>

                {/* Celebration Type Filter */}
                <div className="flex flex-wrap gap-2 mb-10">
                    <button
                        onClick={() => setSelectedType(null)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!selectedType ? 'bg-stone-900 text-white' : 'bg-white text-stone-600 border border-stone-200 hover:border-pink-300'
                            }`}
                    >
                        All Events
                    </button>
                    {CELEBRATION_TYPES.slice(0, 6).map(celebType => (
                        <button
                            key={celebType.type}
                            onClick={() => setSelectedType(celebType.type as CelebrationType)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${selectedType === celebType.type
                                ? 'bg-pink-600 text-white'
                                : 'bg-white text-stone-600 border border-stone-200 hover:border-pink-300'
                                }`}
                        >
                            <span>{celebType.icon}</span> {celebType.label}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Main Gallery */}
                    <div className="lg:col-span-3">
                        <div className={`grid gap-5 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                            {filteredGalleries.map(gallery => (
                                <div
                                    key={gallery.id}
                                    className={`bg-white rounded-2xl overflow-hidden border border-stone-100 hover:border-stone-200 hover:shadow-medium transition-all group cursor-pointer ${viewMode === 'list' ? 'flex' : ''
                                        }`}
                                    onClick={() => onViewGallery?.(gallery.id)}
                                >
                                    <div className={`relative overflow-hidden ${viewMode === 'list' ? 'w-40 flex-shrink-0' : 'aspect-[4/3]'}`}>
                                        <img
                                            src={gallery.image}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            alt={gallery.title}
                                        />
                                        {gallery.featured && (
                                            <div className="absolute top-3 left-3 px-2 py-1 bg-pink-600 text-white text-[10px] font-semibold rounded-md flex items-center gap-1">
                                                <TrendingUp size={10} /> Featured
                                            </div>
                                        )}
                                        <button className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-lg text-stone-400 hover:text-pink-600 transition-all">
                                            <Bookmark size={14} />
                                        </button>
                                    </div>
                                    <div className="p-5">
                                        <div className="text-xs font-medium text-pink-600 mb-1">
                                            {CELEBRATION_LABELS[gallery.type]}
                                        </div>
                                        <h3 className="font-semibold text-stone-800 mb-2 group-hover:text-pink-600 transition-colors">
                                            {gallery.title}
                                        </h3>
                                        <div className="flex items-center gap-3 text-xs text-stone-400">
                                            <span className="flex items-center gap-1">
                                                <MapPin size={12} /> {gallery.location}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Eye size={12} /> {(gallery.views / 1000).toFixed(1)}K
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Heart size={12} /> {gallery.saves}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Trending Styles */}
                        <div className="bg-white rounded-2xl p-5 border border-stone-100">
                            <h3 className="text-xs font-semibold tracking-wide uppercase text-stone-400 mb-4 flex items-center gap-2">
                                <TrendingUp size={12} /> Trending Styles
                            </h3>
                            <div className="space-y-2">
                                {TRENDING_STYLES.map((style, idx) => (
                                    <button
                                        key={style.id}
                                        className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-pink-50 transition-all group"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-stone-300 w-4">#{idx + 1}</span>
                                            <span className="text-sm font-medium text-stone-700 group-hover:text-pink-600">{style.name}</span>
                                        </div>
                                        <span className="text-xs text-stone-400">{style.count}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Share CTA */}
                        <div className="bg-gradient-to-br from-pink-50 via-white to-pink-100 rounded-2xl p-6 relative overflow-hidden border border-pink-100">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-pink-200/50 rounded-full blur-3xl -mr-12 -mt-12" />
                            <div className="absolute bottom-0 left-0 w-16 h-16 bg-pink-300/30 rounded-full blur-2xl -ml-8 -mb-8" />
                            <Camera size={24} className="mb-3 text-pink-500" />
                            <h3 className="text-lg font-semibold mb-2 text-stone-800">Share Your Story</h3>
                            <p className="text-stone-500 text-sm mb-4">
                                Celebrated with Zelybra? Share photos to inspire others.
                            </p>
                            <button
                                onClick={() => setShowSubmitModal(true)}
                                className="w-full bg-pink-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-pink-700 transition-all shadow-lg shadow-pink-200"
                            >
                                Submit Gallery
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Submit Gallery Modal */}
            {showSubmitModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleCloseModal} />
                    <div className="relative bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                        {/* Modal Header */}
                        <div className="sticky top-0 bg-white border-b border-stone-100 p-6 flex items-center justify-between rounded-t-3xl">
                            <div>
                                <h2 className="text-xl font-bold text-stone-800">Submit Your Gallery</h2>
                                <p className="text-sm text-stone-500">Share your celebration with the community</p>
                            </div>
                            <button
                                onClick={handleCloseModal}
                                className="p-2 hover:bg-stone-100 rounded-xl transition-colors"
                            >
                                <X size={20} className="text-stone-400" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6">
                            {submitSuccess ? (
                                // Success State
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle size={32} className="text-emerald-600" />
                                    </div>
                                    <h3 className="text-xl font-bold text-stone-800 mb-2">Successfully Submitted!</h3>
                                    <p className="text-stone-500 mb-6">
                                        Your gallery is under review. We'll notify you once it's approved and live.
                                    </p>
                                    <button
                                        onClick={handleCloseModal}
                                        className="px-6 py-3 bg-pink-600 text-white rounded-xl font-semibold hover:bg-pink-700 transition-colors"
                                    >
                                        Done
                                    </button>
                                </div>
                            ) : (
                                // Form State
                                <div className="space-y-5">
                                    {/* Gallery Title */}
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">
                                            Gallery Title *
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g., Our Royal Wedding in Udaipur"
                                            value={submitForm.title}
                                            onChange={(e) => setSubmitForm({ ...submitForm, title: e.target.value })}
                                            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                                        />
                                    </div>

                                    {/* Celebration Type */}
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">
                                            Celebration Type *
                                        </label>
                                        <select
                                            value={submitForm.celebrationType}
                                            onChange={(e) => setSubmitForm({ ...submitForm, celebrationType: e.target.value as CelebrationType })}
                                            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                                        >
                                            <option value="">Select type...</option>
                                            {CELEBRATION_TYPES.map(c => (
                                                <option key={c.type} value={c.type}>{c.icon} {c.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* City */}
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">
                                            City *
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g., Mumbai, Jaipur, Goa"
                                            value={submitForm.city}
                                            onChange={(e) => setSubmitForm({ ...submitForm, city: e.target.value })}
                                            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all"
                                        />
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">
                                            Tell Your Story
                                        </label>
                                        <textarea
                                            placeholder="Share details about your celebration, vendors you loved, and tips for others..."
                                            value={submitForm.description}
                                            onChange={(e) => setSubmitForm({ ...submitForm, description: e.target.value })}
                                            rows={3}
                                            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all resize-none"
                                        />
                                    </div>

                                    {/* Image Upload */}
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700 mb-2">
                                            Upload Photos (Max 6)
                                        </label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {submitForm.images.map((img, idx) => (
                                                <div key={idx} className="aspect-square rounded-xl overflow-hidden relative group">
                                                    <img src={img} alt="" className="w-full h-full object-cover" />
                                                    <button
                                                        onClick={() => setSubmitForm({
                                                            ...submitForm,
                                                            images: submitForm.images.filter((_, i) => i !== idx)
                                                        })}
                                                        className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <X size={12} />
                                                    </button>
                                                </div>
                                            ))}
                                            {submitForm.images.length < 6 && (
                                                <button
                                                    onClick={handleImageUpload}
                                                    className="aspect-square rounded-xl border-2 border-dashed border-stone-200 flex flex-col items-center justify-center gap-2 text-stone-400 hover:border-pink-300 hover:text-pink-500 transition-all"
                                                >
                                                    <Upload size={20} />
                                                    <span className="text-xs">Add Photo</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        onClick={handleSubmitGallery}
                                        disabled={!submitForm.title || !submitForm.celebrationType || !submitForm.city || isSubmitting}
                                        className={`w-full py-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${submitForm.title && submitForm.celebrationType && submitForm.city && !isSubmitting
                                            ? 'bg-pink-600 text-white hover:bg-pink-700'
                                            : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                                            }`}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Submitting...
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles size={16} />
                                                Submit Gallery
                                            </>
                                        )}
                                    </button>

                                    <p className="text-xs text-stone-400 text-center">
                                        By submitting, you agree to our community guidelines. All submissions are reviewed before going live.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InspirationPage;

