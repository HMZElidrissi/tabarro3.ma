import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { CampaignFilters } from '@/components/campaigns/campaign-filters';
import { DashboardShell } from '@/components/dashboard/shell';
import { TableSkeleton } from '@/components/dashboard/table-skeleton';
import { Button } from '@/components/ui/button';
import CampaignsClient from '@/components/campaigns/campaigns-client';
import { getUser } from '@/auth/session';
import { getCampaigns } from '@/actions/campaign';
import { Role } from '@/types/enums';
import { Campaign } from '@/types/campaign';

const PAGE_SIZE = 10;

interface Params {
    page?: string;
    search?: string;
    status?: string;
    region?: string;
    cityId?: string;
}

export default async function CampaignsPage({
    searchParams,
}: {
    searchParams: Promise<Params>;
}) {
    const currentUser = await getUser();
    if (!currentUser) redirect('/sign-in');
    const params = await searchParams;

    // Organizations only ever see their own campaigns.
    const organizationId =
        currentUser.role === Role.ORGANIZATION ? currentUser.id : undefined;

    return (
        <DashboardShell
            header="Campaigns"
            description="Manage your blood donation campaigns."
            toolbar={
                <Button asChild>
                    <Link href="/dashboard/campaigns/add">
                        <Plus className="h-4 w-4" />
                        Add Campaign
                    </Link>
                </Button>
            }
        >
            <CampaignFilters />
            <Suspense key={JSON.stringify(params)} fallback={<TableSkeleton />}>
                <CampaignsData
                    params={params}
                    userRole={currentUser.role as Role}
                    organizationId={organizationId}
                />
            </Suspense>
        </DashboardShell>
    );
}

async function CampaignsData({
    params,
    userRole,
    organizationId,
}: {
    params: Params;
    userRole: Role;
    organizationId?: string;
}) {
    const { campaigns, totalCount } = await getCampaigns({
        page: Math.max(1, Number(params.page) || 1),
        pageSize: PAGE_SIZE,
        search: params.search ?? '',
        status: params.status as
            | 'upcoming'
            | 'ongoing'
            | 'completed'
            | undefined,
        organizationId,
        region: params.region || undefined,
        cityId: params.cityId || undefined,
    });

    return (
        <CampaignsClient
            campaigns={campaigns as unknown as Campaign[]}
            totalCount={totalCount}
            userRole={userRole}
            organizationId={organizationId}
        />
    );
}
