import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/shell';
import { TableSkeleton } from '@/components/dashboard/table-skeleton';
import { ParticipantFilters } from '@/components/participants/participant-filters';
import { Button } from '@/components/ui/button';
import ParticipantsClient from '@/components/participants/participants-client';
import { BloodGroup, Role } from '@/types/enums';
import { User } from '@/types/user';
import { getUser } from '@/auth/session';
import { getParticipants } from '@/actions/participant';

const PAGE_SIZE = 10;

interface Params {
    page?: string;
    search?: string;
    bloodGroup?: BloodGroup;
    region?: string;
    cityId?: string;
}

export default async function ParticipantsPage({
    searchParams,
}: {
    searchParams: Promise<Params>;
}) {
    const user = await getUser();
    if (user?.role !== Role.ADMIN) redirect('/dashboard');
    const params = await searchParams;

    return (
        <DashboardShell
            header="Participants"
            description="Manage the users who have access to your platform."
            toolbar={
                <Button asChild>
                    <Link href="/dashboard/participants/add">
                        <Plus className="h-4 w-4" />
                        Add Participant
                    </Link>
                </Button>
            }
        >
            <ParticipantFilters />
            <Suspense key={JSON.stringify(params)} fallback={<TableSkeleton />}>
                <ParticipantsData params={params} />
            </Suspense>
        </DashboardShell>
    );
}

async function ParticipantsData({ params }: { params: Params }) {
    const { participants, totalCount } = await getParticipants({
        page: Math.max(1, Number(params.page) || 1),
        pageSize: PAGE_SIZE,
        search: params.search ?? '',
        bloodGroup: params.bloodGroup || undefined,
        region: params.region || undefined,
        cityId: params.cityId || undefined,
    });

    return (
        <ParticipantsClient
            participants={participants as unknown as User[]}
            totalCount={totalCount}
        />
    );
}
