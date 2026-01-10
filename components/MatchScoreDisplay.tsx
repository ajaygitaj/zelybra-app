
import React, { useState } from 'react';
import {
    Target, ChevronDown, ChevronUp, Star, MapPin,
    ShieldCheck, Clock, CheckCircle2, Sparkles, Info
} from 'lucide-react';
import { MatchScore, MatchBreakdown } from '../services/intelligenceService';

interface MatchScoreDisplayProps {
    matchScore: MatchScore;
    compact?: boolean;
}

const FACTOR_ICONS: Record<string, React.ReactNode> = {
    'Event Type': <Sparkles size={14} />,
    'Location': <MapPin size={14} />,
    'Rating': <Star size={14} />,
    'Trust Level': <ShieldCheck size={14} />,
    'Response Speed': <Clock size={14} />,
    'Experience': <CheckCircle2 size={14} />
};

const FACTOR_COLORS: Record<string, string> = {
    'Event Type': 'pink',
    'Location': 'blue',
    'Rating': 'yellow',
    'Trust Level': 'green',
    'Response Speed': 'purple',
    'Experience': 'orange'
};

const MatchScoreDisplay: React.FC<MatchScoreDisplayProps> = ({ matchScore, compact = false }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const percentage = Math.round((matchScore.total / 100) * 100);

    // Color based on score
    const getScoreColor = (score: number) => {
        if (score >= 85) return 'text-green-600 bg-green-50 border-green-200';
        if (score >= 70) return 'text-blue-600 bg-blue-50 border-blue-200';
        if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
        return 'text-slate-600 bg-slate-50 border-slate-200';
    };

    const getBarColor = (factor: string) => {
        const color = FACTOR_COLORS[factor] || 'slate';
        const colorMap: Record<string, string> = {
            pink: 'bg-violet-500',
            blue: 'bg-blue-500',
            yellow: 'bg-yellow-500',
            green: 'bg-green-500',
            purple: 'bg-fuchsia-500',
            orange: 'bg-orange-500',
            slate: 'bg-slate-500'
        };
        return colorMap[color];
    };

    if (compact) {
        return (
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold ${getScoreColor(percentage)}`}>
                <Target size={12} />
                {percentage}% Match
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${getScoreColor(percentage)}`}>
                        <Target size={18} />
                    </div>
                    <div className="text-left">
                        <div className="text-lg font-bold text-slate-900">{percentage}% Match</div>
                        <div className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                            Why this recommendation
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Info size={14} className="text-slate-400" />
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
            </button>

            {/* Breakdown */}
            {isExpanded && (
                <div className="px-5 pb-5 space-y-4 animate-in slide-in-from-top-2">
                    <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 pt-2 border-t border-slate-100">
                        Score Breakdown
                    </div>

                    {matchScore.breakdown.map((item, idx) => (
                        <div key={idx} className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                    {FACTOR_ICONS[item.factor] || <Target size={14} />}
                                    {item.factor}
                                </div>
                                <div className="text-xs font-bold text-slate-500">
                                    {item.score}/{item.maxScore}
                                </div>
                            </div>

                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${getBarColor(item.factor)}`}
                                    style={{ width: `${(item.score / item.maxScore) * 100}%` }}
                                />
                            </div>

                            <div className="text-[10px] text-slate-400 italic">
                                {item.reason}
                            </div>
                        </div>
                    ))}

                    {/* Total */}
                    <div className="pt-4 mt-4 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-slate-900">Total Score</span>
                            <span className={`text-lg font-black ${percentage >= 70 ? 'text-green-600' : 'text-slate-600'}`}>
                                {matchScore.total}/100
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MatchScoreDisplay;
