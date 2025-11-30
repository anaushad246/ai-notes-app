import React from 'react';
import { cn } from '../../lib/utils';

export function Button({ className, children, variant = 'default', size = 'default', ...props }) {
    // Base classes for all buttons with enhanced styling
    const baseClasses = 'inline-flex items-center justify-center rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-95';

    // Size variants
    const sizeClasses = {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
    };

    // Variant classes with modern styling
    let variantClasses = '';

    switch (variant) {
        case 'default':
            variantClasses = 'btn-primary text-primary-foreground hover-lift'; 
            break;
        case 'secondary':
            variantClasses = 'bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground shadow-soft hover:shadow-glow hover-lift';
            break;
        case 'destructive':
            variantClasses = 'bg-gradient-to-r from-destructive to-destructive/80 text-destructive-foreground shadow-soft hover:shadow-glow hover-lift';
            break;
        case 'outline':
            variantClasses = 'border-2 border-primary/20 bg-background/50 backdrop-blur-sm text-primary shadow-soft hover:bg-primary/5 hover:border-primary/40 hover:shadow-glow hover-lift';
            break;
        case 'ghost':
            variantClasses = 'hover:bg-primary/10 hover:text-primary transition-all duration-200';
            break;
        default:
            variantClasses = 'btn-primary text-primary-foreground hover-lift';
            break;
    }

    return (
        <button
            className={cn(baseClasses, sizeClasses[size], variantClasses, className)}
            {...props}
        >
            {children}
        </button>
    );
}