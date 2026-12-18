'use client';

import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface PageHeaderProps {
    title: ReactNode;
    description?: ReactNode;
    /**
     * Controls the underline bar.
     */
    showDecoration?: boolean;
    /**
     * Extra content rendered below the header (e.g. filters).
     */
    children?: ReactNode;
    className?: string;
}

export function PageHeader({
    title,
    description,
    showDecoration = true,
    children,
    className,
}: PageHeaderProps) {
    return (
        <div className={cn('text-center mb-10 relative', className)}>
            <h1 className="text-3xl md:text-4xl font-semibold mb-3 text-foreground">
                {title}
            </h1>

            {description && (
                <p className="text-muted-foreground max-w-2xl mx-auto text-base leading-relaxed">
                    {description}
                </p>
            )}

            {showDecoration && (
                <div className="mt-4 w-16 h-1 bg-brand-500 mx-auto rounded-full" />
            )}

            {children && <div className="mt-8">{children}</div>}
        </div>
    );
}
