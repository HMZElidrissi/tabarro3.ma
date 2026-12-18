'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Role } from '@/types/enums';
import { cn } from '@/lib/utils';

interface StatItem {
    title: string;
    value: number | undefined;
    description: string;
    /** Percent change against last month. */
    change?: number;
}

interface DashboardStatsProps {
    userRole: Role;
    stats: {
        totalParticipants?: number;
        totalOrganizations?: number;
        totalCampaigns: number;
        totalBloodRequests: number;
        activeCampaigns: number;
        upcomingCampaigns: number;
        previousChange?: number;
        unknownBloodGroupCount?: number;
    };
}

/** Numbers only: a label, the figure, what it counts. No icons, no per-card colors. */
export function DashboardStats({ userRole, stats }: DashboardStatsProps) {
    const adminStats: StatItem[] = [
        {
            title: 'Participants',
            value: stats.totalParticipants,
            description: 'Registered on the platform',
            change: stats.previousChange || undefined,
        },
        {
            title: 'Organizations',
            value: stats.totalOrganizations,
            description: 'Registered organizations',
        },
        {
            title: 'Campaigns',
            value: stats.totalCampaigns,
            description: 'Blood donation campaigns',
        },
        {
            title: 'Blood requests',
            value: stats.totalBloodRequests,
            description: 'Active requests',
        },
        {
            title: 'No blood group',
            value: stats.unknownBloodGroupCount,
            description: 'Participants who have not set one',
        },
    ];

    const organizationStats: StatItem[] = [
        {
            title: 'Active campaigns',
            value: stats.activeCampaigns,
            description: 'Currently running',
        },
        {
            title: 'Upcoming campaigns',
            value: stats.upcomingCampaigns,
            description: 'Scheduled',
        },
        {
            title: 'Campaigns',
            value: stats.totalCampaigns,
            description: 'All time',
        },
        {
            title: 'Participants',
            value: stats.totalParticipants,
            description: 'Across your campaigns',
        },
    ];

    const items = userRole === Role.ADMIN ? adminStats : organizationStats;

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {items.map(item => (
                <Card key={item.title}>
                    <CardContent className="space-y-1 p-5">
                        <p className="text-sm text-muted-foreground">
                            {item.title}
                        </p>
                        <p className="font-display text-3xl font-semibold tabular-nums text-foreground">
                            {(item.value ?? 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {item.description}
                        </p>
                        {item.change !== undefined && (
                            <p
                                className={cn(
                                    'pt-1 text-xs font-medium tabular-nums',
                                    item.change > 0
                                        ? 'text-green-700 dark:text-green-500'
                                        : 'text-red-700 dark:text-red-400',
                                )}
                            >
                                {item.change > 0 ? '+' : '−'}
                                {Math.abs(item.change)}% vs last month
                            </p>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
