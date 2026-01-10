/**
 * ═══════════════════════════════════════════════════════════════════════════
 * ZELYBRA UI COMPONENTS
 * Reusable component library following "Serene Celebration" design system
 * ═══════════════════════════════════════════════════════════════════════════
 */

import React from 'react';

// ═══════════════════════════════════════════════════════════════════════════
// BUTTON COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'text';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    loading?: boolean;
    fullWidth?: boolean;
    children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    icon,
    iconPosition = 'right',
    loading = false,
    fullWidth = false,
    children,
    className = '',
    disabled,
    ...props
}) => {
    const baseStyles = 'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
        primary: 'bg-stone-950 text-white hover:bg-violet-600 hover:shadow-elevated hover:shadow-glow-rose hover:-translate-y-0.5 active:translate-y-0',
        secondary: 'bg-white text-stone-800 border border-stone-200 hover:border-stone-300 hover:bg-stone-50',
        ghost: 'bg-transparent text-stone-700 hover:bg-stone-100',
        text: 'bg-transparent text-violet-600 hover:text-violet-700 underline-offset-4 hover:underline'
    };

    const sizes = {
        sm: 'px-4 py-2 text-xs rounded-lg',
        md: 'px-6 py-3 text-sm rounded-xl',
        lg: 'px-8 py-4 text-sm tracking-wide rounded-xl'
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
            disabled={disabled || loading}
            {...props}
        >
            {loading ? (
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
                <>
                    {icon && iconPosition === 'left' && <span className="flex-shrink-0">{icon}</span>}
                    <span>{children}</span>
                    {icon && iconPosition === 'right' && <span className="flex-shrink-0">{icon}</span>}
                </>
            )}
        </button>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// CARD COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

interface CardProps {
    children: React.ReactNode;
    className?: string;
    hover?: boolean;
    padding?: 'none' | 'sm' | 'md' | 'lg';
    onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
    children,
    className = '',
    hover = false,
    padding = 'md',
    onClick
}) => {
    const paddings = {
        none: '',
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8'
    };

    const hoverStyles = hover
        ? 'cursor-pointer hover:border-stone-200 hover:shadow-medium hover:-translate-y-1'
        : '';

    return (
        <div
            className={`bg-white border border-stone-100 rounded-2xl transition-all duration-300 ${paddings[padding]} ${hoverStyles} ${className}`}
            onClick={onClick}
        >
            {children}
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// BADGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'error';
    size?: 'sm' | 'md';
    icon?: React.ReactNode;
    className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
    children,
    variant = 'neutral',
    size = 'sm',
    icon,
    className = ''
}) => {
    const variants = {
        neutral: 'bg-stone-100 text-stone-700',
        primary: 'bg-violet-50 text-violet-700',
        accent: 'bg-gold-100 text-gold-700',
        success: 'bg-emerald-50 text-emerald-700',
        warning: 'bg-amber-50 text-amber-700',
        error: 'bg-red-50 text-red-700'
    };

    const sizes = {
        sm: 'px-2.5 py-1 text-[10px]',
        md: 'px-3 py-1.5 text-xs'
    };

    return (
        <span className={`inline-flex items-center gap-1.5 font-semibold tracking-wide uppercase rounded-full ${variants[variant]} ${sizes[size]} ${className}`}>
            {icon && <span className="flex-shrink-0">{icon}</span>}
            {children}
        </span>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// INPUT COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    hint,
    icon,
    className = '',
    ...props
}) => {
    return (
        <div className="space-y-2">
            {label && (
                <label className="block text-xs font-semibold tracking-wide uppercase text-stone-500">
                    {label}
                </label>
            )}
            <div className="relative">
                {icon && (
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">
                        {icon}
                    </span>
                )}
                <input
                    className={`w-full px-4 py-3.5 bg-white border border-stone-200 rounded-xl text-stone-800 placeholder:text-stone-400 transition-all duration-200 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 ${icon ? 'pl-12' : ''} ${error ? 'border-red-500 focus:ring-red-100' : ''} ${className}`}
                    {...props}
                />
            </div>
            {hint && !error && <p className="text-xs text-stone-500">{hint}</p>}
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// SECTION HEADING
// ═══════════════════════════════════════════════════════════════════════════

interface SectionHeadingProps {
    badge?: string;
    title: string;
    subtitle?: string;
    align?: 'left' | 'center';
    className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
    badge,
    title,
    subtitle,
    align = 'left',
    className = ''
}) => {
    const alignment = align === 'center' ? 'text-center items-center' : 'text-left items-start';

    return (
        <div className={`flex flex-col gap-4 ${alignment} ${className}`}>
            {badge && (
                <Badge variant="primary">{badge}</Badge>
            )}
            <h2 className="font-display text-3xl md:text-4xl font-bold text-stone-950 text-balance">
                {title}
            </h2>
            {subtitle && (
                <p className="text-stone-500 text-lg max-w-2xl leading-relaxed">
                    {subtitle}
                </p>
            )}
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// ICON BUTTON
// ═══════════════════════════════════════════════════════════════════════════

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    icon: React.ReactNode;
    variant?: 'default' | 'filled';
    size?: 'sm' | 'md' | 'lg';
    label: string; // For accessibility
}

export const IconButton: React.FC<IconButtonProps> = ({
    icon,
    variant = 'default',
    size = 'md',
    label,
    className = '',
    ...props
}) => {
    const variants = {
        default: 'bg-transparent text-stone-500 hover:bg-stone-100 hover:text-stone-700',
        filled: 'bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-800'
    };

    const sizes = {
        sm: 'p-2',
        md: 'p-2.5',
        lg: 'p-3'
    };

    return (
        <button
            className={`rounded-xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${variants[variant]} ${sizes[size]} ${className}`}
            aria-label={label}
            {...props}
        >
            {icon}
        </button>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// DIVIDER
// ═══════════════════════════════════════════════════════════════════════════

interface DividerProps {
    className?: string;
    label?: string;
}

export const Divider: React.FC<DividerProps> = ({ className = '', label }) => {
    if (label) {
        return (
            <div className={`flex items-center gap-4 ${className}`}>
                <div className="flex-grow h-px bg-stone-200" />
                <span className="text-xs font-semibold tracking-wide uppercase text-stone-400">{label}</span>
                <div className="flex-grow h-px bg-stone-200" />
            </div>
        );
    }

    return <div className={`h-px bg-stone-200 ${className}`} />;
};

// ═══════════════════════════════════════════════════════════════════════════
// LOADING SKELETON
// ═══════════════════════════════════════════════════════════════════════════

interface SkeletonProps {
    className?: string;
    variant?: 'text' | 'circular' | 'rectangular';
    width?: string | number;
    height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
    className = '',
    variant = 'rectangular',
    width,
    height
}) => {
    const variants = {
        text: 'rounded-md',
        circular: 'rounded-full',
        rectangular: 'rounded-xl'
    };

    const style: React.CSSProperties = {
        width: width || '100%',
        height: height || (variant === 'text' ? '1em' : '100px')
    };

    return (
        <div
            className={`animate-pulse bg-gradient-to-r from-stone-100 via-stone-50 to-stone-100 bg-[length:200%_100%] ${variants[variant]} ${className}`}
            style={style}
        />
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// AVATAR
// ═══════════════════════════════════════════════════════════════════════════

interface AvatarProps {
    src?: string;
    alt?: string;
    name?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
    src,
    alt,
    name,
    size = 'md',
    className = ''
}) => {
    const sizes = {
        sm: 'w-8 h-8 text-xs',
        md: 'w-10 h-10 text-sm',
        lg: 'w-12 h-12 text-base',
        xl: 'w-16 h-16 text-lg'
    };

    const initials = name
        ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
        : '?';

    if (src) {
        return (
            <img
                src={src}
                alt={alt || name || 'Avatar'}
                className={`rounded-xl object-cover ${sizes[size]} ${className}`}
            />
        );
    }

    return (
        <div className={`rounded-xl bg-stone-200 text-stone-600 font-semibold flex items-center justify-center ${sizes[size]} ${className}`}>
            {initials}
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// CONTAINER
// ═══════════════════════════════════════════════════════════════════════════

interface ContainerProps {
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    className?: string;
}

export const Container: React.FC<ContainerProps> = ({
    children,
    size = 'lg',
    className = ''
}) => {
    const sizes = {
        sm: 'max-w-3xl',
        md: 'max-w-5xl',
        lg: 'max-w-7xl',
        xl: 'max-w-[1400px]',
        full: 'max-w-full'
    };

    return (
        <div className={`w-full ${sizes[size]} mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
            {children}
        </div>
    );
};

export default {
    Button,
    Card,
    Badge,
    Input,
    SectionHeading,
    IconButton,
    Divider,
    Skeleton,
    Avatar,
    Container
};
