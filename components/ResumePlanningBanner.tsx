import React from 'react';
import {
    ArrowRight, X, Cake, Heart, PartyPopper,
    Baby, GraduationCap, Sparkles, Home, Briefcase,
    Calendar, MapPin, Users
} from 'lucide-react';
import { CelebrationType } from '../types';
import { PlanningSession, getPlanningProgressSummary } from '../services/sessionPersistence';

interface ResumePlanningBannerProps {
    session: PlanningSession;
    onResume: () => void;
    onStartFresh: () => void;
    onDismiss: () => void;
}

const ResumePlanningBanner: React.FC<ResumePlanningBannerProps> = ({
    session,
    onResume,
    onStartFresh,
    onDismiss
}) => {
    const { progressPercent, stepLabel, celebrationLabel } = getPlanningProgressSummary(session);

    // Get celebration icon
    const getCelebrationIcon = (type?: CelebrationType) => {
        const iconClass = "w-8 h-8 text-white";
        switch (type) {
            case CelebrationType.Birthday:
                return <Cake className={iconClass} />;
            case CelebrationType.Wedding:
            case CelebrationType.Engagement:
            case CelebrationType.Anniversary:
                return <Heart className={iconClass} />;
            case CelebrationType.BabyShower:
                return <Baby className={iconClass} />;
            case CelebrationType.Graduation:
                return <GraduationCap className={iconClass} />;
            case CelebrationType.Housewarming:
                return <Home className={iconClass} />;
            case CelebrationType.CorporateFarewell:
                return <Briefcase className={iconClass} />;
            default:
                return <PartyPopper className={iconClass} />;
        }
    };

    // Format date for display
    const formatDate = (dateString?: string) => {
        if (!dateString) return null;
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        } catch {
            return null;
        }
    };

    return (
        <div className="relative bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 rounded-2xl p-6 mb-8 shadow-xl overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
            </div>

            {/* Dismiss button */}
            <button
                onClick={onDismiss}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                aria-label="Dismiss"
            >
                <X size={18} className="text-white" />
            </button>

            <div className="relative flex flex-col md:flex-row items-start md:items-center gap-6">
                {/* Icon */}
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0">
                    {getCelebrationIcon(session.celebrationType)}
                </div>

                {/* Content */}
                <div className="flex-grow">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs font-medium text-white">
                            {stepLabel}
                        </span>
                        <Sparkles size={14} className="text-yellow-300" />
                    </div>

                    <h3 className="text-xl font-bold text-white mb-1">
                        Continue Planning Your {celebrationLabel}
                    </h3>

                    <p className="text-white/80 text-sm mb-3">
                        You're {progressPercent}% done! Pick up where you left off.
                    </p>

                    {/* Quick summary of saved data */}
                    <div className="flex flex-wrap gap-3 text-white/90 text-sm">
                        {session.city && (
                            <div className="flex items-center gap-1.5">
                                <MapPin size={14} />
                                <span>{session.city}</span>
                            </div>
                        )}
                        {session.eventDate && (
                            <div className="flex items-center gap-1.5">
                                <Calendar size={14} />
                                <span>{formatDate(session.eventDate)}</span>
                            </div>
                        )}
                        {session.guestRange && (
                            <div className="flex items-center gap-1.5">
                                <Users size={14} />
                                <span>{session.guestRange} guests</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <button
                        onClick={onResume}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-pink-600 font-bold rounded-xl hover:bg-pink-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                    >
                        Continue <ArrowRight size={18} />
                    </button>
                    <button
                        onClick={onStartFresh}
                        className="px-6 py-3 bg-transparent border-2 border-white/50 text-white font-medium rounded-xl hover:bg-white/10 transition-all"
                    >
                        Start Fresh
                    </button>
                </div>
            </div>

            {/* Progress bar */}
            <div className="mt-6 relative">
                <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-white rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            </div>
        </div>
    );
};

export default ResumePlanningBanner;
