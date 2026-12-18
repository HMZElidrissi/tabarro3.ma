import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/dashboard/shell';
import { TableSkeleton } from '@/components/dashboard/table-skeleton';
import { UrlPagination } from '@/components/dashboard/url-pagination';
import { ParticipantFilters } from '@/components/participants/participant-filters';
import { LatestCampaignParticipants } from '@/components/dashboard/latest-campaign-participants';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { getUser } from '@/auth/session';
import { getCampaignParticipants } from '@/actions/dashboard';
import { Role } from '@/types/enums';

const PAGE_SIZE = 10;

interface Params {
    page?: string;
    search?: string;
    bloodGroup?: string;
    region?: string;
    cityId?: string;
}

export default async function CampaignParticipantsPage({
    searchParams,
}: {
    searchParams: Promise<Params>;
}) {
    const user = await getUser();
    if (
        !user ||
        (user.role !== Role.ADMIN && user.role !== Role.ORGANIZATION)
    ) {
        redirect('/dashboard');
    }
    const params = await searchParams;

    return (
        <DashboardShell
            header="Campaign Participants"
            description="View and analyze campaign participants."
        >
            <ParticipantFilters />
            <Suspense key={JSON.stringify(params)} fallback={<TableSkeleton />}>
                <ParticipantsData
                    params={params}
                    userRole={user.role as Role}
                />
            </Suspense>
        </DashboardShell>
    );
}

async function ParticipantsData({
    params,
    userRole,
}: {
    params: Params;
    userRole: Role;
}) {
    const { participants, totalCount } = await getCampaignParticipants({
        page: Number(params.page) || 1,
        pageSize: PAGE_SIZE,
        search: params.search,
        bloodGroup: params.bloodGroup,
        region: params.region,
        cityId: params.cityId,
    });

    return (
        <Card>
            <CardHeader>
                <CardTitle>Campaign Participants</CardTitle>
                <CardDescription>
                    {totalCount} total participants found
                </CardDescription>
            </CardHeader>
            <CardContent>
                <LatestCampaignParticipants
                    participants={participants as any}
                    userRole={userRole}
                />
                <UrlPagination totalPages={Math.ceil(totalCount / PAGE_SIZE)} />
            </CardContent>
        </Card>
    );
}
