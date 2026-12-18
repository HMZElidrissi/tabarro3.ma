'use client';

import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { getBloodGroupLabel } from '@/config/blood-group';
import { getLocation } from '@/config/locations';
import { cn, formatDate } from '@/lib/utils';
import { PublicBloodRequest } from '@/types/blood-request';
import { StatusDot } from '@/components/custom/status-dot';
import { RevealContactDialog } from '@/components/blood-requests/reveal-contact-dialog';

interface BloodRequestCardProps {
    request: PublicBloodRequest;
    signedIn: boolean;
    dict: any;
    lang: string;
    isRTL?: boolean;
}

export function BloodRequestCard({
    request,
    signedIn,
    dict,
    lang,
    isRTL,
}: BloodRequestCardProps) {
    const status = request.status.toLowerCase();
    const isActive = status === 'active';
    const place = getLocation(request.cityId, isRTL);
    const reveal = dict.bloodRequests.reveal;

    return (
        <Card
            className={cn(
                'flex h-full flex-col rounded-xl border border-border/60 bg-card shadow-none transition-colors duration-200 hover:border-foreground/20',
                !isActive && 'bg-muted/20',
            )}
        >
            <CardContent className="flex flex-1 flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-4">
                    <span
                        dir="ltr"
                        className={cn(
                            'font-display text-4xl font-semibold leading-none tracking-tight',
                            isActive
                                ? 'text-brand-600 dark:text-brand-400'
                                : 'text-muted-foreground/60',
                        )}
                    >
                        {getBloodGroupLabel(
                            request.bloodGroup,
                            dict,
                            'request',
                        )}
                    </span>
                    <StatusDot
                        tone={isActive ? 'live' : 'closed'}
                        className="pt-1"
                    >
                        {dict.bloodRequests.status[status]}
                    </StatusDot>
                </div>

                <div className="space-y-0.5">
                    <p className="text-base font-medium text-foreground">
                        {place?.cityName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {request.location || place?.regionName}
                    </p>
                </div>

                {request.description && (
                    // dir="auto": the message may be Arabic inside a French page.
                    <div
                        dir="auto"
                        className={cn(
                            'rounded-lg px-4 pb-4 pt-1',
                            isActive
                                ? 'bg-brand-50/70 dark:bg-brand-950/40'
                                : 'bg-muted/40',
                        )}
                    >
                        <span
                            aria-hidden="true"
                            className={cn(
                                'block h-8 select-none font-display text-5xl leading-[1.2]',
                                isActive
                                    ? 'text-brand-300 dark:text-brand-700'
                                    : 'text-muted-foreground/30',
                            )}
                        >
                            &ldquo;
                        </span>
                        <p className="line-clamp-6 text-sm leading-relaxed text-foreground/85">
                            {request.description}
                        </p>
                    </div>
                )}

                <p className="mt-auto text-xs tabular-nums text-muted-foreground">
                    {place?.regionName && request.location
                        ? `${place.regionName} · `
                        : ''}
                    {formatDate(request.createdAt.toISOString(), lang)}
                </p>
            </CardContent>

            {/* Contacts never ship in the page: they sit behind a rate-limited action. */}
            {request.canReveal && (
                <CardFooter className="px-5 pb-5 pt-0">
                    <RevealContactDialog
                        requestId={request.id}
                        signedIn={signedIn}
                        dict={dict}
                    />
                </CardFooter>
            )}
            {!isActive && (
                <CardFooter className="px-5 pb-5 pt-0">
                    <p className="text-sm text-muted-foreground">
                        {status === 'fulfilled'
                            ? reveal.fulfilledNote
                            : reveal.cancelledNote}
                    </p>
                </CardFooter>
            )}
        </Card>
    );
}
