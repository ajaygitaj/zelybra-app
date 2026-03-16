
import React, { useState } from 'react';
import {
    Star, ShieldCheck, Lock, CheckCircle2, ThumbsUp, Camera,
    Award, Clock, Calendar, AlertCircle, X, Sparkles
} from 'lucide-react';
import { Review, Vendor, Booking, BookingStatus } from '../types';

interface ReviewsSectionProps {
    vendor: Vendor;
    reviews: Review[];
    userBookings?: Booking[];
    onSubmitReview?: (review: { rating: number; comment: string; photos?: string[] }) => void;
}

const ReviewsSection: React.FC<ReviewsSectionProps> = ({
    vendor,
    reviews,
    userBookings = [],
    onSubmitReview
}) => {
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Check if user has completed booking with this vendor (enables review)
    const completedBooking = userBookings.find(
        b => b.vendorId === vendor.id && b.status === BookingStatus.Completed
    );
    const canReview = !!completedBooking;
    const hasReviewed = false; // Would check against existing reviews

    // Calculate rating distribution
    const ratingDistribution = [5, 4, 3, 2, 1].map(stars => {
        const count = reviews.filter(r => Math.floor(r.rating) === stars).length;
        const percentage = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
        return { stars, count, percentage };
    });

    const handleSubmitReview = async () => {
        if (rating === 0 || !comment.trim()) return;

        setIsSubmitting(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        onSubmitReview?.({ rating, comment });
        setShowReviewModal(false);
        setRating(0);
        setComment('');
        setIsSubmitting(false);
    };

    return (
        <div className="space-y-12">
            {/* Rating Overview */}
            <div className="flex flex-col md:flex-row gap-12 items-center bg-slate-50 p-12 rounded-[3rem] border border-slate-100">
                <div className="text-center md:border-r md:border-slate-200 md:pr-12 md:mr-4">
                    <div className="text-7xl font-black text-slate-900 mb-2">{vendor.rating}</div>
                    <div className="flex justify-center gap-1 text-yellow-400 mb-3">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} size={20} fill={i < Math.floor(vendor.rating) ? "currentColor" : "none"} strokeWidth={2.5} />
                        ))}
                    </div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                        {vendor.reviewsCount} Verified Reviews
                    </div>
                </div>

                <div className="flex-grow w-full space-y-3">
                    {ratingDistribution.map(({ stars, percentage }) => (
                        <div key={stars} className="flex items-center gap-6">
                            <span className="text-xs font-black text-slate-400 w-4">{stars}</span>
                            <div className="flex-grow h-2 bg-white rounded-full overflow-hidden shadow-inner">
                                <div
                                    className="h-full bg-violet-600 rounded-full transition-all duration-1000"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                            <span className="text-[10px] font-black text-slate-400 w-12 text-right">{percentage}%</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Trust Signals */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
                    <div className="p-3 bg-green-50 rounded-xl text-green-600">
                        <ShieldCheck size={20} />
                    </div>
                    <div>
                        <div className="text-lg font-bold text-slate-900">{vendor.completedBookings || 0}</div>
                        <div className="text-[9px] font-black uppercase tracking-widest text-slate-400">Completed</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
                    <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                        <Clock size={20} />
                    </div>
                    <div>
                        <div className="text-lg font-bold text-slate-900">{vendor.responseTime || '< 2h'}</div>
                        <div className="text-[9px] font-black uppercase tracking-widest text-slate-400">Response</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
                    <div className="p-3 bg-yellow-50 rounded-xl text-yellow-600">
                        <Star size={20} />
                    </div>
                    <div>
                        <div className="text-lg font-bold text-slate-900">{vendor.rating}</div>
                        <div className="text-[9px] font-black uppercase tracking-widest text-slate-400">Rating</div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
                    <div className="p-3 bg-fuchsia-50 rounded-xl text-fuchsia-600">
                        <Award size={20} />
                    </div>
                    <div>
                        <div className="text-lg font-bold text-slate-900">{vendor.trustTier}</div>
                        <div className="text-[9px] font-black uppercase tracking-widest text-slate-400">Trust Tier</div>
                    </div>
                </div>
            </div>

            {/* Write Review Button */}
            <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-slate-900 serif">Verified Reviews</h3>

                {canReview && !hasReviewed ? (
                    <button
                        onClick={() => setShowReviewModal(true)}
                        className="text-[10px] font-black uppercase tracking-widest text-white bg-violet-600 px-6 py-3 rounded-full hover:bg-violet-700 transition-all flex items-center gap-2 shadow-lg"
                    >
                        <Star size={14} /> Write Your Review
                    </button>
                ) : !canReview ? (
                    <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-100 px-6 py-3 rounded-full">
                        <Lock size={14} /> Book & Complete Event to Review
                    </div>
                ) : (
                    <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-green-600 bg-green-50 px-6 py-3 rounded-full">
                        <CheckCircle2 size={14} /> You've Reviewed
                    </div>
                )}
            </div>

            {/* Reviews List */}
            <div className="space-y-8">
                {reviews.map((review) => (
                    <div key={review.id} className="group pb-8 border-b border-slate-100 last:border-0">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-4">
                                <img
                                    src={review.userAvatar}
                                    className="w-14 h-14 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform"
                                    alt={review.userName}
                                />
                                <div>
                                    <div className="font-bold text-slate-900 text-lg mb-0.5">{review.userName}</div>
                                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                        <Calendar size={10} /> {review.createdAt}
                                        <span className="w-1 h-1 rounded-full bg-slate-200" />
                                        {review.celebrationType || 'Wedding'}
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <div className="flex gap-0.5 text-yellow-400">
                                    {[...Array(5)].map((_, starIdx) => (
                                        <Star key={starIdx} size={14} fill={starIdx < review.rating ? "currentColor" : "none"} />
                                    ))}
                                </div>
                                <div className="flex items-center gap-1.5 text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                                    <ShieldCheck size={10} /> VERIFIED
                                </div>
                            </div>
                        </div>
                        <p className="text-slate-600 leading-relaxed font-light italic mb-4">"{review.comment}"</p>

                        {/* Review Actions */}
                        <div className="flex items-center gap-4">
                            <button className="flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-violet-600 transition-colors">
                                <ThumbsUp size={14} /> Helpful ({review.helpfulCount || 0})
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Review Modal */}
            {showReviewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
                        {/* Header */}
                        <div className="bg-slate-900 px-8 py-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-white font-bold text-lg">Share Your Experience</h3>
                                <p className="text-white/60 text-xs">Your review helps others make informed decisions</p>
                            </div>
                            <button
                                onClick={() => setShowReviewModal(false)}
                                className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Verified Booking Badge */}
                        <div className="bg-green-50 border-b border-green-100 px-8 py-3 flex items-center gap-3">
                            <CheckCircle2 size={16} className="text-green-600" />
                            <span className="text-xs text-green-700 font-medium">
                                Verified booking on {completedBooking?.eventDate || 'Recent'}
                            </span>
                        </div>

                        {/* Form */}
                        <div className="p-8 space-y-8">
                            {/* Rating */}
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">
                                    Your Rating *
                                </label>
                                <div className="flex gap-3 justify-center">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            onMouseEnter={() => setHoverRating(star)}
                                            onMouseLeave={() => setHoverRating(0)}
                                            onClick={() => setRating(star)}
                                            className="transition-transform hover:scale-110"
                                        >
                                            <Star
                                                size={40}
                                                className={`transition-colors ${star <= (hoverRating || rating)
                                                        ? 'text-yellow-400 fill-yellow-400'
                                                        : 'text-slate-200'
                                                    }`}
                                            />
                                        </button>
                                    ))}
                                </div>
                                <div className="text-center mt-3 text-sm font-medium text-slate-500">
                                    {rating === 0 ? 'Select your rating' :
                                        rating === 1 ? 'Poor' :
                                            rating === 2 ? 'Fair' :
                                                rating === 3 ? 'Good' :
                                                    rating === 4 ? 'Very Good' :
                                                        'Excellent!'}
                                </div>
                            </div>

                            {/* Comment */}
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">
                                    Your Review *
                                </label>
                                <textarea
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Share details about your experience with this vendor..."
                                    className="w-full border border-slate-200 rounded-2xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-violet-500/20 resize-none"
                                    rows={4}
                                />
                            </div>

                            {/* Photo Upload Placeholder */}
                            <button className="w-full border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center gap-3 hover:border-violet-300 hover:bg-violet-50/50 transition-all">
                                <Camera size={24} className="text-slate-400" />
                                <span className="text-xs font-bold text-slate-500">Add Photos (Optional)</span>
                            </button>

                            {/* Submit */}
                            <button
                                onClick={handleSubmitReview}
                                disabled={rating === 0 || !comment.trim() || isSubmitting}
                                className={`w-full py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${rating > 0 && comment.trim() && !isSubmitting
                                        ? 'bg-violet-600 text-white shadow-lg hover:bg-violet-700'
                                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    }`}
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Review'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReviewsSection;
