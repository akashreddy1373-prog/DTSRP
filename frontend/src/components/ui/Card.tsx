import React from 'react';
import { cn } from '@/utils/cn';

export const Card = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
    return (
        <div className={cn('glass-card rounded-xl p-6 overflow-hidden relative group', className)} {...props}>
            {/* Subtle hover effect overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            <div className="relative z-10">{children}</div>
        </div>
    );
};
