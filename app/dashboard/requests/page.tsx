import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { BloodRequestFilters } from '@/components/requests/request-filters';
import { DashboardShell } from '@/components/dashboard/shell';
import { TableSkeleton } from '@/components/dashboard/table-skeleton';
import { Button } from '@/components/ui/button';
import { getUser } from '@/auth/session';
import { getBloodRequests } from '@/actions/request';
import { BloodGroup, Role } from '@/types/enums';
import { BloodRequest } from '@/types/blood-request';
import BloodRequestsClient from '@/components/requests/requests-client';

const PAGE_SIZE = 10;

interface Params {
    page?: string;
    search?: string;
    status?: string;
    bloodGroup?: BloodGroup;
    region?: string;
    cityId?: string;
}

export default async function RequestsPage({
    searchParams,
}: {
    searchParams: Promise<Params>;
}) {
    const user = await getUser();
    if (!user || user.role !== Role.ADMIN) redirect('/dashboard');
    const params = await searchParams;

    return (
        <DashboardShell
            header="Requests"
            description="Manage your blood requests."
            toolbar={
                <Button asChild>
                    <Link href="/dashboard/requests/add">
                        <Plus className="h-4 w-4" />
                        Add Request
                    </Link>
                </Button>
            }
        >
            <BloodRequestFilters />
            {/* Keyed by the filters: a change shows the skeleton, not a stale table. */}
            <Suspense key={JSON.stringify(params)} fallback={<TableSkeleton />}>
                <RequestsData params={params} userRole={user.role as Role} />
            </Suspense>
        </DashboardShell>
    );
}

async function RequestsData({
    params,
    userRole,
}: {
    params: Params;
    userRole: Role;
}) {
    const { requests, totalCount } = await getBloodRequests({
        page: Math.max(1, Number(params.page) || 1),
        pageSize: PAGE_SIZE,
        search: params.search ?? '',
        status: params.status || undefined,
        bloodGroup: params.bloodGroup,
        region: params.region || undefined,
        cityId: params.cityId || undefined,
    });

    return (
        <BloodRequestsClient
            requests={requests as unknown as BloodRequest[]}
            totalCount={totalCount}
            userRole={userRole}
        />
    );
}
