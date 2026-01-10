import React from 'react';
import { Sparkles, X, Pencil } from 'lucide-react';
import { usePlanningContext } from '../contexts/PlanningContext';
import { CELEBRATION_LABELS } from '../types';

interface PlanningBannerProps {
    onEdit?: () => void;
}

const PlanningBanner: React.FC<PlanningBannerProps> = ({ onEdit }) => {
    const { planningIntent, clearPlanningIntent, getFormattedSummary } = usePlanningContext();

    if (!planningIntent.isActive) {
        return null;
    }

    const summary = getFormattedSummary();
    if (!summary) return null;

    return (
        <div className="bg-gradient-to-r from-pink-50 via-fuchsia-50 to-purple-50 border-b border-pink-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                <div className="flex items-center justify-between gap-4">
                    {/* Planning Info */}
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center">
                            <Sparkles size={16} className="text-pink-600" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-pink-600 uppercase tracking-wide">
                                Planning Session
                            </p>
                            <p className="text-sm font-semibold text-stone-800 truncate">
                                {summary}
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                        {onEdit && (
                            <button
                                onClick={onEdit}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-pink-600 hover:bg-pink-100 rounded-lg transition-colors"
                            >
                                <Pencil size={14} />
                                <span className="hidden sm:inline">Edit</span>
                            </button>
                        )}
                        <button
                            onClick={clearPlanningIntent}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
                            title="Clear planning session"
                        >
                            <X size={14} />
                            <span className="hidden sm:inline">Clear</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlanningBanner;
