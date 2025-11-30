import React from 'react';
import { cn } from '../../lib/utils';

export function Input({ className, type, ...props }) {
    return (
        <input
            type={type}
            className={cn(
                'flex h-11 w-full rounded-lg border-2 border-input/50 bg-background/50 backdrop-blur-sm px-4 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 hover:border-primary/30 hover:bg-background focus:border-primary focus:bg-background focus:shadow-glow',
                className
            )}
            {...props}
        />
    );
}