'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { getBloodGroupLabel } from '@/config/blood-group';
import { getLocation } from '@/config/locations';
import { getStatusColor } from '@/lib/utils';
import { PublicBloodRequest } from '@/types/blood-request';
import { RevealContactDialog } from '@/components/blood-requests/reveal-contact-dialog';
import { InboxIcon } from '@heroicons/react/24/outline';
import { formatDate } from '@/lib/utils';
import { Calendar, MapPin } from 'lucide-react';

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
    return (
        <Card className="h-full flex flex-col shadow-sm hover:shadow-md transition-shadow duration-200 bg-card">
            <CardContent className="flex-1 p-4">
                <div className="space-y-3">
                    {/* Header with badges */}
                    <div className="flex items-center justify-between">
                        <Badge
                            variant="secondary"
                            className="bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-900/50 dark:text-red-400 dark:hover:bg-red-900/60 font-semibold text-sm px-2 py-1"
                            dir="ltr"
                        >
                            {getBloodGroupLabel(
                                request.bloodGroup,
                                dict,
                                'request',
                            )}
                        </Badge>
                        <Badge
                            variant="outline"
                            className={`${getStatusColor(request.status)} text-xs px-2 py-1`}
                        >
                            {
                                dict.bloodRequests.status[
                                    request.status.toLowerCase()
                                ]
                            }
                        </Badge>
                    </div>

                    {/* Location info in a more compact layout */}
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-sm text-foreground">
                            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="font-medium">
                                {getLocation(request.cityId, isRTL)?.regionName}
                            </span>
                            <span className="text-muted-foreground/50">•</span>
                            <span>
                                {getLocation(request.cityId, isRTL)?.cityName}
                            </span>
                        </div>

                        {request.location && (
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <InboxIcon className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="truncate">
                                    {request.location}
                                </span>
                            </div>
                        )}

                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="truncate">
                                {formatDate(
                                    request.createdAt.toISOString(),
                                    lang,
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Description */}
                    {request.description && (
                        <div className="bg-muted/30 rounded-lg p-3 border-l-4 border-brand-500/20">
                            <p className="text-sm text-foreground">
                                {request.description}
                            </p>
                        </div>
                    )}
                </div>
            </CardContent>

            {/* Contacts are never in the page: they sit behind a rate-limited action. */}
            {request.canReveal && (
                <CardFooter className="p-4 pt-0">
                    <RevealContactDialog
                        requestId={request.id}
                        signedIn={signedIn}
                        dict={dict}
                    />
                </CardFooter>
            )}
            {!request.canReveal &&
                request.status.toLowerCase() !== 'active' && (
                    <CardFooter className="p-4 pt-0">
                        <p className="text-sm text-muted-foreground">
                            {request.status.toLowerCase() === 'fulfilled'
                                ? dict.bloodRequests.reveal.fulfilledNote
                                : dict.bloodRequests.reveal.cancelledNote}
                        </p>
                    </CardFooter>
                )}
        </Card>
    );
}
