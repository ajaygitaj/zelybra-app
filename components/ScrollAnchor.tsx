
import React from 'react';
import { ChevronDown } from 'lucide-react';

interface ScrollAnchorProps {
    label?: string;
    showArrow?: boolean;
    className?: string;
}

const ScrollAnchor: React.FC<ScrollAnchorProps> = ({
    label = "Keep exploring",
    showArrow = true,
    className = ""
}) => {
    return (
        <div className={`flex items-center justify-center gap-2 py-4 md:py-6 ${className}`}>
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-stone-200" />
            <span className="text-[10px] md:text-xs font-medium text-stone-400 uppercase tracking-wider flex items-center gap-1">
                {label}
                {showArrow && <ChevronDown size={12} className="animate-bounce" />}
            </span>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-stone-200" />
        </div>
    );
};

export default ScrollAnchor;
