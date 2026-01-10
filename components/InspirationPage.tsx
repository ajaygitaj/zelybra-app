
import React, { useState } from 'react';
import {
    Heart, Camera, Grid, List, Search, Bookmark, MapPin, TrendingUp, Eye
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

    const filteredGalleries = INSPIRATION_GALLERIES.filter(g =>
        (!selectedType || g.type === selectedType) &&
        (!searchQuery || g.title.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const featuredGallery = INSPIRATION_GALLERIES.find(g => g.featured);

    return (
        <div className="min-h-screen bg-stone-25">
            {/* Hero Section */}
            <div className="relative h-[45vh] overflow-hidden">
                <img
                    src={featuredGallery?.image || INSPIRATION_GALLERIES[0].image}
                    className="w-full h-full object-cover"
                    alt="Inspiration Hero"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
                    <div className="max-w-7xl mx-auto">
                        <span className="inline-block px-3 py-1 bg-pink-600 text-white rounded-lg text-xs font-medium mb-4">
                            Inspiration Gallery
                        </span>
                        <h1 className="text-3xl md:text-5xl font-display font-bold text-white mb-3">
                            Find Your Style
                        </h1>
                        <p className="text-white/60 text-base md:text-lg max-w-lg">
                            Explore real celebrations curated by our community for inspiration.
                        </p>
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
                        <div className="bg-stone-950 rounded-2xl p-6 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-pink-600/20 rounded-full blur-3xl -mr-12 -mt-12" />
                            <Camera size={24} className="mb-3 text-pink-400" />
                            <h3 className="text-lg font-semibold mb-2">Share Your Story</h3>
                            <p className="text-white/50 text-sm mb-4">
                                Celebrated with Zelybra? Share photos to inspire others.
                            </p>
                            <button className="w-full bg-pink-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-pink-700 transition-all">
                                Submit Gallery
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InspirationPage;
