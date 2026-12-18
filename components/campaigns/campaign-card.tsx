'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin } from 'lucide-react';
import { Campaign } from '@/types/campaign';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusDot } from '@/components/custom/status-dot';
import { participateInCampaign } from '@/actions/home';
import { format } from 'date-fns';
import { arMA, enUS, fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { getLocation } from '@/config/locations';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface CampaignCardProps {
    campaign: Campaign;
    authenticated: boolean;
    userId?: string;
    dict: any;
    lang?: string;
    passed?: boolean;
}

export function CampaignCard({
    campaign,
    authenticated,
    userId,
    dict,
    lang = 'fr',
    passed = false,
}: CampaignCardProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);

    const isParticipating = campaign.participants.some(
        p => p.userId === userId,
    );

    const handleParticipate = async () => {
        if (!authenticated) {
            // Redirect to participate page for quick signup
            router.push(`/participate?campaignId=${campaign.id}`);
            return;
        }
        setDialogOpen(true);
    };

    const confirmParticipation = async () => {
        try {
            setIsLoading(true);
            await participateInCampaign(campaign.id, userId!);
            router.refresh();
        } catch (error) {
            console.error('Error participating in campaign:', error);
        } finally {
            setIsLoading(false);
            setDialogOpen(false);
        }
    };

    const isUpcoming = new Date(campaign.startTime) > new Date();
    const isPast = new Date(campaign.endTime) < new Date();
    const isOngoing =
        new Date(campaign.startTime) <= new Date() &&
        new Date(campaign.endTime) >= new Date();

    const status = isOngoing
        ? { tone: 'live' as const, text: dict.Ongoing }
        : isUpcoming
          ? { tone: 'upcoming' as const, text: dict.Upcoming }
          : { tone: 'closed' as const, text: dict.Past };

    const locale = { fr, en: enUS, ar: arMA }[lang as 'fr' | 'en' | 'ar'] ?? fr;
    const start = new Date(campaign.startTime);
    const end = new Date(campaign.endTime);
    const multiDay = format(start, 'yyyy-MM-dd') !== format(end, 'yyyy-MM-dd');
    // Organizers often wrap titles in emoji; keep the words.
    const title = campaign.name
        .replace(/\p{Extended_Pictographic}\uFE0F?/gu, '')
        .trim();
    const dimmed = status.tone === 'closed';
    const place = getLocation(campaign.cityId, lang === 'ar');
    const dateLabel = multiDay
        ? `${format(start, 'd MMMM', { locale })} – ${format(end, 'd MMMM yyyy', { locale })}`
        : format(start, 'd MMMM yyyy', { locale });

    return (
        <>
            <Card
                className={cn(
                    'flex h-full flex-col rounded-xl border border-border/60 bg-card shadow-none transition-colors duration-200 hover:border-foreground/20',
                    dimmed && 'bg-muted/20',
                )}
            >
                <CardContent className="flex flex-1 flex-col gap-4 p-5">
                    <div className="flex items-start justify-between gap-4">
                        <span
                            className={cn(
                                'font-display text-3xl font-semibold leading-tight tracking-tight',
                                dimmed
                                    ? 'text-muted-foreground/60'
                                    : 'text-brand-600 dark:text-brand-400',
                            )}
                        >
                            {place?.cityName}
                        </span>
                        <div className="flex flex-col items-end gap-1 pt-1.5">
                            <StatusDot tone={status.tone}>
                                {status.text}
                            </StatusDot>
                            {isParticipating && (
                                <span className="text-xs font-medium text-brand-700 dark:text-brand-400">
                                    {dict.Participating}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="space-y-0.5">
                        <h3 className="line-clamp-2 text-base font-medium text-foreground">
                            {title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {campaign.organization!.name}
                        </p>
                    </div>

                    {campaign.description && (
                        <p className="line-clamp-4 text-sm leading-relaxed text-foreground/80">
                            {campaign.description}
                        </p>
                    )}

                    <div className="mt-auto space-y-1 text-xs text-muted-foreground">
                        <p className="flex items-start gap-1.5">
                            <MapPin
                                aria-hidden="true"
                                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            />
                            <span>{campaign.location}</span>
                        </p>
                        <p className="tabular-nums ps-5">{dateLabel}</p>
                    </div>
                </CardContent>

                {!passed && (
                    <CardFooter className="px-5 pb-5 pt-0">
                        <Button
                            variant={isParticipating ? 'outline' : 'default'}
                            size="sm"
                            className="w-full"
                            onClick={handleParticipate}
                            disabled={isParticipating || isLoading}
                        >
                            {isParticipating
                                ? dict.Participating
                                : dict.Participate}
                        </Button>
                    </CardFooter>
                )}
            </Card>

            <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {dict.Confirm_Participation}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {dict.confirming_description}"{campaign.name}"?{' '}
                            {dict.confirming_description_2} {campaign.location}{' '}
                            {dict.from}{' '}
                            {format(campaign.startTime, 'dd-MM-yyyy')} {dict.to}{' '}
                            {format(campaign.endTime, 'dd-MM-yyyy')}.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{dict.Cancel}</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmParticipation}
                            disabled={isLoading}
                        >
                            {isLoading ? dict.Confirming : dict.Confirm}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
