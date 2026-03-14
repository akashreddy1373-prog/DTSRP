import React from 'react';
import { cn } from '@/utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    neon?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', neon = false, ...props }, ref) => {
        const variants = {
            primary: 'bg-cyan-600 hover:bg-cyan-500 text-white',
            secondary: 'bg-purple-600 hover:bg-purple-500 text-white',
            outline: 'border border-cyan-500 text-cyan-400 hover:bg-cyan-900/30',
            ghost: 'text-cyan-400 hover:text-cyan-300 hover:bg-cyan-900/20',
        };

        const sizes = {
            sm: 'px-3 py-1.5 text-sm',
            md: 'px-4 py-2 text-base',
            lg: 'px-6 py-3 text-lg font-semibold',
        };

        return (
            <button
                ref={ref}
                className={cn(
                    'inline-flex items-center justify-center rounded-md transition-all duration-300',
                    variants[variant],
                    sizes[size],
                    neon && 'neon-border shadow-[0_0_15px_rgba(0,255,255,0.5)]',
                    className
                )}
                {...props}
            />
        );
    }
);
Button.displayName = 'Button';
