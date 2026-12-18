import { Suspense } from 'react';
import { DashboardShell } from '@/components/dashboard/shell';
import { DashboardStats } from '@/components/dashboard/stats';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getUser } from '@/auth/session';
import {
    getDashboardStats,
    getParticipantsPerCity,
    getParticipantsPerRegion,
    getRecentParticipants,
    getLatestCampaignParticipants,
    getParticipantAnalytics,
} from '@/actions/dashboard';
import { Overview } from '@/components/dashboard/overview';
import { RegionChart } from '@/components/dashboard/region-chart';
import { RecentParticipants } from '@/components/dashboard/recent-participants';
import { OrganizationRecentParticipants } from '@/components/dashboard/organization-recent-participants';
import { ParticipantAnalytics } from '@/components/dashboard/participant-analytics';
import { Role } from '@/types/enums';
import { User } from '@/types/user';

function CardSkeleton({ className }: { className?: string }) {
    return (
        <Card className={className} aria-busy="true">
            <CardHeader className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-56" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-56 w-full" />
            </CardContent>
        </Card>
    );
}

function StatsSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full" />
            ))}
        </div>
    );
}

// Every section fetches on its own and streams in on its own, so the page
// is as fast as its quickest card and no card waits for the slowest query.
export default async function DashboardPage() {
    const user = await getUser();
    if (!user) return null;
    const role = user.role as Role;

    return (
        <DashboardShell header="Dashboard">
            <Suspense fallback={<StatsSkeleton />}>
                <StatsSection role={role} />
            </Suspense>

            {role === Role.ADMIN ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                    <Suspense
                        fallback={
                            <CardSkeleton className="md:col-span-1 lg:col-span-2" />
                        }
                    >
                        <CityCard />
                    </Suspense>
                    <Suspense
                        fallback={
                            <CardSkeleton className="md:col-span-1 lg:col-span-2" />
                        }
                    >
                        <RegionCard />
                    </Suspense>
                    <Suspense
                        fallback={
                            <CardSkeleton className="md:col-span-2 lg:col-span-1" />
                        }
                    >
                        <RecentCard />
                    </Suspense>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    <Suspense fallback={<CardSkeleton />}>
                        <OrgParticipantsCard />
                    </Suspense>
                    <Suspense fallback={<CardSkeleton />}>
                        <OrgAnalyticsCard />
                    </Suspense>
                </div>
            )}
        </DashboardShell>
    );
}

async function StatsSection({ role }: { role: Role }) {
    const stats = await getDashboardStats();
    return <DashboardStats userRole={role} stats={stats as any} />;
}

async function CityCard() {
    const data = await getParticipantsPerCity();
    return (
        <Card className="md:col-span-1 lg:col-span-2">
            <CardHeader>
                <CardTitle>Participants by City</CardTitle>
                <CardDescription>
                    Top cities with most participants
                </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
                <Overview data={data} />
            </CardContent>
        </Card>
    );
}

async function RegionCard() {
    const data = await getParticipantsPerRegion();
    return (
        <Card className="md:col-span-1 lg:col-span-2">
            <CardHeader>
                <CardTitle>Participants by Region</CardTitle>
                <CardDescription>
                    Regional distribution of participants
                </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
                <RegionChart data={data} />
            </CardContent>
        </Card>
    );
}

async function RecentCard() {
    const participants = await getRecentParticipants();
    return (
        <Card className="md:col-span-2 lg:col-span-1">
            <CardHeader>
                <CardTitle>Recent Participants</CardTitle>
                <CardDescription>Latest platform participants</CardDescription>
            </CardHeader>
            <CardContent>
                <RecentParticipants participants={participants as User[]} />
            </CardContent>
        </Card>
    );
}

async function OrgParticipantsCard() {
    const participants = await getLatestCampaignParticipants(
        undefined,
        undefined,
        10,
    );
    return (
        <OrganizationRecentParticipants participants={participants as any} />
    );
}

async function OrgAnalyticsCard() {
    const data = await getParticipantAnalytics();
    return <ParticipantAnalytics data={data} />;
}
