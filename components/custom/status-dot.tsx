import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type StatusTone = 'live' | 'upcoming' | 'closed';

const DOT: Record<StatusTone, string> = {
    live: 'bg-green-600',
    upcoming: 'bg-brand-600',
    closed: 'bg-muted-foreground/40',
};

/** The one status indicator: a dot and a word. Used by requests and campaigns. */
export function StatusDot({
    tone,
    children,
    className,
}: {
    tone: StatusTone;
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground',
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cn('h-1.5 w-1.5 rounded-full', DOT[tone])}
            />
            {children}
        </span>
    );
}
