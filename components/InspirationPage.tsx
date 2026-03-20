import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Heart, MessageCircle, Bookmark, Share2, MoreHorizontal,
    X, Sparkles, MapPin, IndianRupee, Star, Play, Search,
    Upload, CheckCircle, Image as ImageIcon, Volume2, VolumeX, Send, ChevronRight,
    Ticket, CalendarDays, Check
} from 'lucide-react';
import { CelebrationType, CELEBRATION_LABELS, Page } from '../types';
import { CELEBRATION_TYPES } from '../constants';

interface InspirationPageProps {
    onBack?: () => void;
    onViewGallery?: (id: string) => void;
    setPage?: (page: Page) => void;
}

// Monetization Layer: Spotlights / Stories
const SPOTLIGHT_STORIES = [
    { id: 's1', title: 'Sabyasachi 2026', image: 'https://images.unsplash.com/photo-1596484552993-9dddb18390b2?auto=format&fit=crop&w=200&q=80', isSponsored: true },
    { id: 's2', title: 'Trending Mehendi', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=200&q=80' },
    { id: 's3', title: 'Flash Deal: Goa', image: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=200&q=80', isSponsored: true },
    { id: 's4', title: 'Royal Mandaps', image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=200&q=80' },
    { id: 's5', title: 'Floral Decor', image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=200&q=80' },
    { id: 's6', title: 'Minimalist', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=200&q=80' },
];

// ─── MOCK EVENTS LIST (for Tag an Event picker) ───────────────────────────────
const TAGGABLE_EVENTS = [
    { id: 'mock-1', title: 'Neon Nights — EDM Festival', date: '5 Apr', city: 'Kochi', image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&q=80&w=200' },
    { id: 'mock-2', title: 'Kerala Food Carnival', date: '12 Apr', city: 'Kochi', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=200' },
    { id: 'mock-5', title: 'College Rave — Cusat Fest', date: '20 Apr', city: 'Kochi', image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=200' },
    { id: 'mock-8', title: 'Beach Party — Full Moon Night', date: '10 Apr', city: 'Kochi', image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=200' },
];

// The Feed Architecture (Masonry / Reels)
const FEED_POSTS = [
    {
        id: 'p1',
        type: CelebrationType.Wedding,
        author: { name: 'Priya & Rahul', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100', isVendor: false },
        media: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
        isVideo: false,
        heightClass: 'h-[400px]',
        caption: 'Our fairytale setup in Jaipur couldn\'t have been better. The floral mandap was a dream!',
        location: 'Jaipur',
        likes: 1204,
        comments: 45,
        budgetRange: '₹15L - ₹20L',
        eventTag: null as { eventId: string; eventTitle: string; eventDate: string; eventPrice: string } | null,
        vendors: [
            { role: 'Venue', name: 'Rambagh Palace', rating: 4.9, image: 'https://images.unsplash.com/photo-1542314831-c6a4d14d8c85?w=50' },
            { role: 'Decorator', name: 'Floral Tales', rating: 4.8, image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=50' }
        ]
    },
    {
        id: 'p2',
        type: CelebrationType.Wedding,
        author: { name: 'Lens & Light', avatar: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100', isVendor: true },
        media: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        poster: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=600&h=1066&q=80',
        isVideo: true,
        heightClass: 'h-[500px]',
        caption: 'Behind the scenes of the most beautiful Sangeet entry! 💃✨',
        location: 'Udaipur',
        likes: 8930,
        comments: 120,
        budgetRange: '₹5L - ₹8L',
        eventTag: null as { eventId: string; eventTitle: string; eventDate: string; eventPrice: string } | null,
        vendors: [
            { id: 'v1', role: 'Photographer', name: 'Lens & Light', rating: 4.7, image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=50' },
            { id: 'v2', role: 'Choreographer', name: 'Step & Groove', rating: 4.9, image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=50' }
        ]
    },
    {
        id: 'p3',
        type: CelebrationType.BabyShower,
        author: { name: 'Mumbai Events Co.', avatar: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=100', isVendor: true },
        media: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80',
        isVideo: false,
        heightClass: 'h-[300px]',
        caption: 'A pastel dream for baby Ayaan. 🎈🍼',
        location: 'Mumbai',
        likes: 342,
        comments: 12,
        budgetRange: '₹1L - ₹2L',
        eventTag: null as { eventId: string; eventTitle: string; eventDate: string; eventPrice: string } | null,
        vendors: [
            { role: 'Event Planner', name: 'Mumbai Events Co.', rating: 4.6, image: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=50' }
        ]
    },
    {
        id: 'p4',
        type: CelebrationType.Wedding,
        author: { name: 'Goa Snaps', avatar: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=100', isVendor: true },
        media: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=600&h=800&q=80',
        isVideo: false,
        heightClass: 'h-[450px]',
        caption: 'Vibes from the Neon Nights festival were absolutely insane! 🎶🔥',
        location: 'Kochi',
        likes: 5690,
        comments: 89,
        budgetRange: '₹10L - ₹15L',
        eventTag: { eventId: 'mock-1', eventTitle: 'Neon Nights — EDM Festival', eventDate: '5 Apr', eventPrice: '₹499' },
        vendors: [
            { role: 'Venue', name: 'Marine Drive Grounds', rating: 4.9, image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=50' },
            { role: 'Photographer', name: 'Goa Snaps', rating: 4.5, image: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=50' }
        ]
    },
    {
        id: 'p5',
        type: CelebrationType.Birthday,
        author: { name: 'Vikram S.', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100', isVendor: false },
        media: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=600&h=400&q=80',
        isVideo: false,
        heightClass: 'h-[250px]',
        caption: '50th birthday bash was epic!',
        location: 'Delhi',
        likes: 120,
        comments: 4,
        budgetRange: '₹2L - ₹3L',
        eventTag: null as { eventId: string; eventTitle: string; eventDate: string; eventPrice: string } | null,
        vendors: [
            { role: 'Caterer', name: 'Gourmet Bites', rating: 4.9, image: 'https://images.unsplash.com/photo-1555244162-803834f87a4d?w=50' }
        ]
    },
    {
        id: 'p6',
        type: CelebrationType.Wedding,
        author: { name: 'Glow Artistry', avatar: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=100', isVendor: true },
        media: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        poster: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=600&h=900&q=80',
        isVideo: true,
        heightClass: 'h-[480px]',
        caption: 'The food stalls at Kerala Food Carnival were unreal 🤤🍛 Must-visit next year!',
        location: 'Kochi',
        likes: 12400,
        comments: 310,
        budgetRange: '₹50K+',
        eventTag: { eventId: 'mock-2', eventTitle: 'Kerala Food Carnival', eventDate: '12 Apr', eventPrice: '₹199' },
        vendors: [
            { id: 'v3', role: 'Bridal Makeup', name: 'Glow Artistry', rating: 4.8, image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=50' }
        ]
    },
    {
        id: 'p7',
        type: CelebrationType.Birthday,
        author: { name: 'Anjali K.', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100', isVendor: false },
        media: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&h=800&q=80',
        isVideo: false,
        heightClass: 'h-[420px]',
        caption: 'Beach party under the full moon 🌕🔥 Best night of the year!',
        location: 'Kochi',
        likes: 3450,
        comments: 67,
        budgetRange: '₹1L',
        eventTag: { eventId: 'mock-8', eventTitle: 'Beach Party — Full Moon Night', eventDate: '10 Apr', eventPrice: '₹399' },
        vendors: []
    }
];

// Reusable Video Player with Intersection Observer
const FeedVideo = ({ src, poster, isMuted, toggleMute }: { src: string, poster: string, isMuted: boolean, toggleMute: (e: React.MouseEvent) => void }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    videoRef.current?.play().then(() => setIsPlaying(true)).catch(() => {});
                } else {
                    videoRef.current?.pause();
                    setIsPlaying(false);
                }
            },
            { threshold: 0.6 }
        );

        if (videoRef.current) {
            observer.observe(videoRef.current);
        }

        return () => {
            if (videoRef.current) observer.unobserve(videoRef.current);
        };
    }, []);

    return (
        <div className="w-full h-full relative group/video">
            <video
                ref={videoRef}
                src={src}
                poster={poster}
                muted={isMuted}
                loop
                playsInline
                className="w-full h-full object-cover"
            />
            <button 
                onClick={toggleMute}
                className="absolute top-4 right-4 bg-black/40 backdrop-blur-md rounded-full p-2 text-white opacity-0 group-hover/video:opacity-100 transition-opacity"
            >
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                    <Play size={40} className="text-white opacity-80" />
                </div>
            )}
        </div>
    );
};

export default function InspirationPage({ onBack, onViewGallery, setPage }: InspirationPageProps) {
    const [activeFilter, setActiveFilter] = useState<string>('All');
    const [searchQuery, setSearchQuery] = useState('');
    
    // Commerce Bottom Sheet State
    const [selectedPost, setSelectedPost] = useState<typeof FEED_POSTS[0] | null>(null);
    
    // Spotlight Story State
    const [activeStory, setActiveStory] = useState<typeof SPOTLIGHT_STORIES[0] | null>(null);
    
    // UGS / Vendor Upload State
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showEventPicker, setShowEventPicker] = useState(false);
    const [selectedUploadEvent, setSelectedUploadEvent] = useState<typeof TAGGABLE_EVENTS[0] | null>(null);
    
    // Social interactions
    const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
    const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());
    
    // Video Muting state across feed
    const [isMuted, setIsMuted] = useState(true);

    // Messaging flow
    const [messageVendor, setMessageVendor] = useState<any>(null);
    const [messageText, setMessageText] = useState('');
    const [isSending, setIsSending] = useState(false);

    const handleToggleMute = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsMuted(!isMuted);
    };

    const handleSendMessage = () => {
        if (!messageText.trim()) return;
        setIsSending(true);
        setTimeout(() => {
            setIsSending(false);
            setMessageVendor(null);
            setMessageText('');
            // Optional: Show success toast here
        }, 1000);
    };

    const handleToggleLike = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setLikedPosts(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const handleToggleSave = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setSavedPosts(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    // Prevent body scroll when commerce sheet or story viewer is open
    useEffect(() => {
        if (selectedPost || showUploadModal || activeStory) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
        return () => { document.body.style.overflow = 'auto'; };
    }, [selectedPost, showUploadModal, activeStory]);

    // Auto-advance or close stories (simple 5s timer)
    useEffect(() => {
        if (activeStory) {
            const timer = setTimeout(() => setActiveStory(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [activeStory]);

    return (
        <div className="min-h-screen bg-stone-50 pb-20">
            {/* Sticky Header with Search & Filters */}
            <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-stone-100 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
                    <div className="flex gap-4 items-center">
                        <div className="flex-grow relative">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                type="text"
                                placeholder="Search inspiration (e.g. Boho Mandap Goa)"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-stone-100 rounded-full text-sm outline-none focus:ring-2 focus:ring-pink-100 transition-all"
                            />
                        </div>
                        <button onClick={() => setShowUploadModal(true)} className="hidden md:flex items-center gap-2 bg-pink-600 text-white px-5 py-3 rounded-full text-sm font-bold shadow-md hover:bg-pink-700 transition-colors">
                            <Upload size={16} /> Share Post
                        </button>
                    </div>

                    {/* Celebration Type Filters */}
                    <div className="flex overflow-x-auto mt-4 gap-2 pb-1 scrollbar-hide">
                        <button
                            onClick={() => setActiveFilter('All')}
                            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                activeFilter === 'All' ? 'bg-stone-900 text-white' : 'bg-transparent text-stone-600 hover:bg-stone-100'
                            }`}
                        >
                            For You
                        </button>
                        {CELEBRATION_TYPES.map(c => (
                            <button
                                key={c.type}
                                onClick={() => setActiveFilter(c.type)}
                                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                    activeFilter === c.type ? 'bg-stone-900 text-white' : 'bg-transparent text-stone-600 hover:bg-stone-100'
                                }`}
                            >
                                {c.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
                
                {/* Monetization Layer: Spotlight Stories */}
                <div className="mb-8">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-4 px-2">Spotlights & Deals</h3>
                    <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 px-2">
                        {SPOTLIGHT_STORIES.map(story => (
                            <div key={story.id} onClick={() => setActiveStory(story)} className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer group">
                                <div className={`w-20 h-20 rounded-full p-1 transition-transform group-hover:scale-105 ${
                                    story.isSponsored ? 'bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600' : 'bg-stone-200'
                                }`}>
                                    <div className="w-full h-full rounded-full bg-white border-2 border-white overflow-hidden">
                                        <img src={story.image} alt={story.title} className="w-full h-full object-cover" />
                                    </div>
                                </div>
                                <span className="text-[11px] font-semibold text-stone-700 w-20 text-center truncate">{story.title}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* The Feed Architecture (Masonry) */}
                <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
                    {FEED_POSTS.filter(p => activeFilter === 'All' || p.type === activeFilter).map(post => (
                        <div 
                            key={post.id} 
                            className="break-inside-avoid bg-white rounded-[1.5rem] border border-stone-100 shadow-sm overflow-hidden flex flex-col group cursor-pointer hover:shadow-xl transition-all duration-300"
                            onClick={() => setSelectedPost(post)}
                        >
                            {/* Feed Item Header */}
                            <div className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <img src={post.author.avatar} alt={post.author.name} className="w-8 h-8 rounded-full object-cover bg-stone-100" />
                                    <div>
                                        <div className="text-sm font-bold text-stone-900 flex items-center gap-1">
                                            {post.author.name}
                                            {post.author.isVendor && <Sparkles size={12} className="text-pink-500 fill-pink-500" />}
                                        </div>
                                        <div className="text-[10px] uppercase tracking-wider font-semibold text-stone-400">
                                            {CELEBRATION_LABELS[post.type]}
                                        </div>
                                    </div>
                                </div>
                                <MoreHorizontal size={20} className="text-stone-400 hover:text-stone-900" />
                            </div>

                            {/* Feed Item Media */}
                            <div className={`relative w-full ${post.heightClass} bg-stone-100 overflow-hidden`}>
                                {post.isVideo ? (
                                    <FeedVideo 
                                        src={post.media} 
                                        poster={post.poster || post.media} 
                                        isMuted={isMuted} 
                                        toggleMute={handleToggleMute} 
                                    />
                                ) : (
                                    <img src={post.media} alt="Post" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                )}

                                {/* Tagged Vendors Pill */}
                                {post.vendors.length > 0 && (
                                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-stone-800 shadow-sm flex items-center gap-1.5 transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                                        <Bookmark size={12} className="text-pink-600 fill-pink-600" /> {post.vendors.length} Vendors Tagged
                                    </div>
                                )}

                                {/* 🎫 "From This Event" Badge + Book Tickets CTA (The Zelybra Loop) */}
                                {post.eventTag && (
                                    <div className="absolute bottom-4 right-4 left-4 flex flex-col gap-2">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setPage?.(Page.LiveEvents); }}
                                            className="self-start bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full text-[11px] font-bold text-stone-800 shadow-md flex items-center gap-1.5 hover:bg-pink-50 transition-all border border-stone-100"
                                        >
                                            <CalendarDays size={12} className="text-pink-600" />
                                            From: {post.eventTag.eventTitle}
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setPage?.(Page.LiveEvents); }}
                                            className="self-start bg-pink-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-pink-600/30 flex items-center gap-1.5 hover:bg-pink-700 transition-all"
                                        >
                                            <Ticket size={13} /> Book Tickets · {post.eventTag.eventPrice}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Feed Item Engagement & Caption */}
                            <div className="p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex gap-4">
                                        <button 
                                            onClick={(e) => handleToggleLike(e, post.id)} 
                                            className="flex flex-col items-center gap-1 text-stone-500 hover:text-pink-600 transition-colors"
                                        >
                                            <Heart size={20} className={likedPosts.has(post.id) ? 'fill-pink-600 text-pink-600' : ''} />
                                        </button>
                                        <button className="flex flex-col items-center gap-1 text-stone-500 hover:text-indigo-600 transition-colors">
                                            <MessageCircle size={20} />
                                        </button>
                                        <button className="flex flex-col items-center gap-1 text-stone-500 hover:text-emerald-600 transition-colors">
                                            <Share2 size={20} />
                                        </button>
                                    </div>
                                    <button 
                                        onClick={(e) => handleToggleSave(e, post.id)} 
                                        className="text-stone-500 hover:text-stone-900 transition-colors"
                                    >
                                        <Bookmark size={20} className={savedPosts.has(post.id) ? 'fill-stone-900 text-stone-900' : ''} />
                                    </button>
                                </div>
                                
                                <div className="text-xs font-bold text-stone-900 mb-2">
                                    {(likedPosts.has(post.id) ? post.likes + 1 : post.likes).toLocaleString()} likes
                                </div>
                                <p className="text-sm text-stone-800 line-clamp-2 leading-relaxed">
                                    <span className="font-bold mr-2">{post.author.name}</span>
                                    {post.caption}
                                </p>
                                {post.comments > 0 && (
                                    <div className="text-xs text-stone-400 mt-2 font-medium">View all {post.comments} comments</div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Float Upload Button for Mobile */}
            <button 
                onClick={() => setShowUploadModal(true)}
                className="md:hidden fixed bottom-6 flex items-center gap-2 right-6 bg-pink-600 text-white p-4 rounded-full shadow-xl hover:bg-pink-700 transition-all z-40"
            >
                <Upload size={20} /> <span className="font-bold text-sm pr-1">Post</span>
            </button>

            {/* COMMERCE BOTTOM SHEET */}
            {selectedPost && (
                <>
                    {/* Backdrop */}
                    <div 
                        className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 transition-opacity" 
                        onClick={() => setSelectedPost(null)}
                    />
                    
                    {/* The Sheet */}
                    <div className="fixed inset-x-0 bottom-0 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 w-full md:w-[450px] max-h-[90vh] bg-white rounded-t-[2rem] md:rounded-[2rem] z-[60] flex flex-col shadow-2xl overflow-hidden transform transition-transform">
                        
                        {/* Drag Handle (Mobile) */}
                        <div className="w-full flex justify-center pt-3 pb-1 md:hidden">
                            <div className="w-12 h-1.5 bg-stone-200 rounded-full" />
                        </div>

                        {/* Top Bar */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
                            <div className="text-lg font-bold text-stone-900">Get This Look</div>
                            <button onClick={() => setSelectedPost(null)} className="p-2 bg-stone-100 rounded-full text-stone-500 hover:bg-stone-200">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="overflow-y-auto flex-grow pb-8">
                            {/* Preview of the Post */}
                            <div className="p-6 bg-stone-50 border-b border-stone-100 flex gap-4 items-center">
                                <img src={selectedPost.media} alt="Preview" className="w-16 h-20 object-cover rounded-xl shadow-sm" />
                                <div>
                                    <div className="text-sm text-stone-800 line-clamp-2 mb-2 font-medium">{selectedPost.caption}</div>
                                    <div className="flex items-center gap-2 text-xs font-bold text-stone-500">
                                        <MapPin size={12} /> {selectedPost.location}
                                        <span className="px-2 py-0.5 bg-stone-200 rounded text-[10px] uppercase ml-2">Budget: {selectedPost.budgetRange}</span>
                                    </div>
                                </div>
                            </div>

                            {/* 🎫 Event Tag Section (Zelybra Loop — Commerce Bottom Sheet) */}
                            {selectedPost.eventTag && (
                                <div className="p-6 bg-gradient-to-r from-pink-50 to-purple-50 border-b border-stone-100">
                                    <h4 className="text-xs font-bold uppercase tracking-widest text-pink-600 mb-3 flex items-center gap-2">
                                        <Ticket size={14} /> From a Live Event
                                    </h4>
                                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 flex items-center gap-4">
                                        <div className="flex-grow">
                                            <div className="text-sm font-bold text-stone-900">{selectedPost.eventTag.eventTitle}</div>
                                            <div className="text-[11px] text-stone-500 mt-0.5 flex items-center gap-1">
                                                <CalendarDays size={11} /> {selectedPost.eventTag.eventDate} · Kochi
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setPage?.(Page.LiveEvents)}
                                            className="bg-pink-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-pink-600/20 hover:bg-pink-700 transition-all flex items-center gap-1.5 whitespace-nowrap"
                                        >
                                            <Ticket size={13} /> Book · {selectedPost.eventTag.eventPrice}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Tagged Vendors List */}
                            <div className="p-6">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-4 flex items-center gap-2">
                                    <Sparkles size={14} className="text-pink-500" /> Tagged Vendors ({selectedPost.vendors.length})
                                </h4>
                                
                                {selectedPost.vendors.length > 0 ? (
                                    <div className="space-y-4">
                                        {selectedPost.vendors.map((vendor, idx) => (
                                            <div key={idx} className="flex items-center gap-4 bg-white border border-stone-100 p-3 rounded-2xl hover:border-pink-200 hover:shadow-md transition-all">
                                                <img src={vendor.image} alt={vendor.name} className="w-12 h-12 rounded-full object-cover bg-stone-100" />
                                                <div className="flex-grow">
                                                    <div className="text-[10px] font-bold text-pink-600 uppercase tracking-wider">{vendor.role}</div>
                                                    <div className="text-sm font-bold text-stone-900 leading-tight">{vendor.name}</div>
                                                    <div className="flex items-center text-xs font-semibold text-stone-500 mt-0.5">
                                                        <Star size={12} className="text-amber-400 fill-amber-400 mr-1" /> {vendor.rating}
                                                    </div>
                                                </div>
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); setMessageVendor(vendor); }}
                                                    className="px-4 py-2 bg-stone-900 text-white text-xs font-bold rounded-xl hover:bg-pink-600 transition-colors shadow-sm whitespace-nowrap"
                                                >
                                                    Message
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-stone-500 text-sm">
                                        No vendors were tagged in this post.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* MESSAGE VENDOR MODAL */}
            {messageVendor && (
                <>
                    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-[70] transition-opacity" onClick={() => setMessageVendor(null)} />
                    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] md:w-[400px] bg-white rounded-2xl md:rounded-[2rem] z-[80] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                            <div className="flex items-center gap-3">
                                <img src={messageVendor.image} alt={messageVendor.name} className="w-10 h-10 rounded-full object-cover shadow-sm"/>
                                <div>
                                    <div className="text-sm font-bold text-stone-900">{messageVendor.name}</div>
                                    <div className="text-[10px] font-bold text-pink-600 uppercase tracking-widest">{messageVendor.role}</div>
                                </div>
                            </div>
                            <button onClick={() => setMessageVendor(null)} className="p-2 text-stone-400 hover:text-stone-800 bg-white rounded-full shadow-sm hover:shadow transition-all">
                                <X size={16} />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="bg-stone-50 rounded-xl p-4 mb-4 border border-stone-100 text-sm text-stone-600 text-center">
                                Mentioning you saw their work on <span className="font-bold text-stone-900">Zelybra Inspiration</span> gets you priority replies!
                            </div>
                            <textarea 
                                rows={4} 
                                value={messageText}
                                onChange={(e) => setMessageText(e.target.value)}
                                placeholder={`Hi ${messageVendor.name}, I found your amazing work on Zelybra and would love to check your availability...`}
                                className="w-full px-4 py-3 bg-white border border-stone-200 rounded-xl text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all font-medium resize-none mb-4"
                            />
                            <button 
                                onClick={handleSendMessage}
                                disabled={!messageText.trim() || isSending}
                                className={`w-full py-3.5 rounded-xl font-bold flex justify-center items-center gap-2 transition-all ${
                                    messageText.trim() && !isSending 
                                        ? 'bg-pink-600 text-white hover:bg-pink-700 shadow-lg shadow-pink-200' 
                                        : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                                }`}
                            >
                                {isSending ? 'Sending...' : <><Send size={16} /> Send Inquiry</>}
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* UGC UPLOAD MODAL */}
            {showUploadModal && (
                <>
                    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50" onClick={() => setShowUploadModal(false)} />
                    <div className="fixed inset-x-0 bottom-0 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 w-full md:w-[500px] h-[85vh] md:h-auto max-h-[90vh] bg-white rounded-t-[2rem] md:rounded-[2.5rem] z-[60] flex flex-col shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between p-6 border-b border-stone-100 bg-white sticky top-0">
                            <h2 className="text-xl font-bold text-stone-900">Create Post</h2>
                            <button onClick={() => setShowUploadModal(false)} className="p-2 bg-stone-100 rounded-full text-stone-500 hover:bg-stone-200">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            <div className="border-2 border-dashed border-stone-200 rounded-2xl p-10 text-center bg-stone-50/50 hover:bg-stone-50 cursor-pointer mb-6 transition-colors">
                                <Upload size={32} className="mx-auto text-stone-400 mb-3" />
                                <div className="text-sm font-bold text-stone-700 mb-1">Upload Photo or Video</div>
                                <div className="text-xs text-stone-500">Share your event with the world</div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-stone-700 mb-1.5">Caption</label>
                                    <textarea rows={3} placeholder="Tell us about this beautiful moment..." className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 resize-none font-medium"></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-stone-700 mb-1.5 flex items-center gap-2">
                                        <Sparkles size={14} className="text-pink-500"/> Tag Vendors
                                    </label>
                                    <div className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-400 flex items-center justify-between cursor-pointer hover:bg-stone-100">
                                        <span>Search to tag vendors...</span>
                                        <ChevronRight size={16} />
                                    </div>
                                </div>

                                {/* 🎫 Tag an Event (Zelybra Loop) */}
                                <div>
                                    <label className="block text-sm font-bold text-stone-700 mb-1.5 flex items-center gap-2">
                                        <Ticket size={14} className="text-pink-500"/> Tag a Live Event
                                    </label>
                                    {selectedUploadEvent ? (
                                        <div className="w-full px-4 py-3 bg-pink-50 border border-pink-200 rounded-xl text-sm flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <img src={selectedUploadEvent.image} alt="" className="w-8 h-8 rounded-lg object-cover"/>
                                                <div>
                                                    <div className="font-bold text-stone-900 text-xs">{selectedUploadEvent.title}</div>
                                                    <div className="text-[10px] text-stone-500">{selectedUploadEvent.date} · {selectedUploadEvent.city}</div>
                                                </div>
                                            </div>
                                            <button onClick={() => setSelectedUploadEvent(null)} className="p-1 text-stone-400 hover:text-stone-700">
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setShowEventPicker(!showEventPicker)}
                                            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-400 flex items-center justify-between cursor-pointer hover:bg-stone-100 transition-colors"
                                        >
                                            <span>Were you at a live event? Tag it!</span>
                                            <ChevronRight size={16} className={`transition-transform ${showEventPicker ? 'rotate-90' : ''}`} />
                                        </button>
                                    )}
                                    {showEventPicker && !selectedUploadEvent && (
                                        <div className="mt-2 bg-white border border-stone-200 rounded-xl overflow-hidden shadow-lg max-h-48 overflow-y-auto">
                                            {TAGGABLE_EVENTS.map(ev => (
                                                <button
                                                    key={ev.id}
                                                    onClick={() => { setSelectedUploadEvent(ev); setShowEventPicker(false); }}
                                                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-pink-50 transition-colors text-left border-b border-stone-50 last:border-0"
                                                >
                                                    <img src={ev.image} alt="" className="w-10 h-10 rounded-lg object-cover"/>
                                                    <div className="flex-grow">
                                                        <div className="text-sm font-bold text-stone-900">{ev.title}</div>
                                                        <div className="text-[10px] text-stone-500">{ev.date} · {ev.city}</div>
                                                    </div>
                                                    <CalendarDays size={14} className="text-stone-300" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <button className="w-full py-4 mt-4 bg-pink-600 text-white rounded-xl font-bold hover:bg-pink-700 transition-colors shadow-lg shadow-pink-200">
                                    Share to Inspiration
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* FULL SCREEN STORY VIEWER */}
            {activeStory && (
                <div className="fixed inset-0 bg-black z-[100] flex flex-col animate-in fade-in duration-200">
                    {/* Progress Bar (simulated) */}
                    <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-black/60 to-transparent z-10 flex pt-3 px-2 gap-1">
                        <div className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
                            <div className="h-full bg-white rounded-full w-full animate-[progress_5s_linear_forwards]" />
                        </div>
                    </div>

                    {/* Header */}
                    <div className="absolute top-6 inset-x-0 px-4 flex justify-between items-center z-10 text-white">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/50">
                                <img src={activeStory.image} alt="Avatar" className="w-full h-full object-cover" />
                            </div>
                            <div>
                                <div className="font-bold text-sm tracking-wide">{activeStory.title}</div>
                                {activeStory.isSponsored && <div className="text-[10px] uppercase font-bold text-white/70">Sponsored</div>}
                            </div>
                        </div>
                        <button onClick={() => setActiveStory(null)} className="p-2 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors">
                            <X size={24} />
                        </button>
                    </div>

                    {/* Image / Video area */}
                    <div className="flex-grow flex items-center justify-center relative">
                        <img src={activeStory.image} alt={activeStory.title} className="w-full h-full object-cover max-w-lg mx-auto" />
                        
                        {/* Swipe up CTA */}
                        {activeStory.isSponsored && (
                            <div className="absolute bottom-8 inset-x-0 flex flex-col items-center justify-center text-white animate-bounce cursor-pointer" onClick={() => setActiveStory(null)}>
                                <ChevronRight size={24} className="-rotate-90 text-white/80" />
                                <span className="text-xs font-bold uppercase tracking-widest mt-1 text-white/90 drop-shadow-md">View Offer</span>
                            </div>
                        )}
                    </div>
                </div>
            )}
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes progress {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(0); }
                }
            `}} />
        </div>
    );
}
