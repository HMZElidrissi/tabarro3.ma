import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/dashboard/shell';
import { TableSkeleton } from '@/components/dashboard/table-skeleton';
import { UrlPagination } from '@/components/dashboard/url-pagination';
import { AccountsTable } from '@/components/organizations/accounts-table';
import {
    AccountsTab,
    AccountsTabs,
} from '@/components/organizations/accounts-tabs';
import { InvitationsTable } from '@/components/organizations/invitations-table';
import { InviteOrganizationDialog } from '@/components/organizations/invite-organization-dialog';
import { OrganizationFilters } from '@/components/organizations/organization-filters';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { getUser } from '@/auth/session';
import {
    AccountKind,
    countAccounts,
    listAccounts,
    listPendingInvitations,
} from '@/lib/accounts';
import { Role } from '@/types/enums';

const PAGE_SIZE = 10;

export interface AccountsParams {
    tab?: string;
    page?: string;
    search?: string;
    region?: string;
    cityId?: string;
}

const TABS: AccountsTab[] = ['organizations', 'admins', 'pending'];

export async function AccountsView({
    searchParams,
}: {
    searchParams: Promise<AccountsParams>;
}) {
    const user = await getUser();
    if (user?.role !== Role.ADMIN) redirect('/dashboard');

    const params = await searchParams;
    const tab: AccountsTab = TABS.includes(params.tab as AccountsTab)
        ? (params.tab as AccountsTab)
        : 'organizations';

    const counts = await countAccounts();

    return (
        <DashboardShell
            header="Organizations & Admins"
            description="Manage our partners, admins, and pending invitations."
            toolbar={
                <InviteOrganizationDialog
                    defaultRole={
                        tab === 'admins' ? Role.ADMIN : Role.ORGANIZATION
                    }
                />
            }
        >
            <AccountsTabs tab={tab} counts={counts}>
                {tab === 'pending' ? (
                    <Suspense fallback={<TableSkeleton rows={4} />}>
                        <PendingInvitations />
                    </Suspense>
                ) : (
                    <>
                        <OrganizationFilters
                            showLocation={tab === 'organizations'}
                        />
                        <Suspense
                            key={JSON.stringify(params)}
                            fallback={<TableSkeleton />}
                        >
                            <AccountsData
                                kind={tab}
                                params={params}
                                currentUserId={user.id}
                            />
                        </Suspense>
                    </>
                )}
            </AccountsTabs>
        </DashboardShell>
    );
}

async function AccountsData({
    kind,
    params,
    currentUserId,
}: {
    kind: AccountKind;
    params: AccountsParams;
    currentUserId: string;
}) {
    const { accounts, totalCount } = await listAccounts({
        kind,
        page: Number(params.page) || 1,
        pageSize: PAGE_SIZE,
        search: params.search,
        region: params.region,
        cityId: params.cityId,
    });

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    {kind === 'admins' ? 'Admins' : 'Organizations'}
                </CardTitle>
                <CardDescription>
                    {totalCount}{' '}
                    {kind === 'admins' ? 'admins' : 'organizations'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <AccountsTable
                    kind={kind}
                    accounts={accounts}
                    currentUserId={currentUserId}
                />
                <UrlPagination totalPages={Math.ceil(totalCount / PAGE_SIZE)} />
            </CardContent>
        </Card>
    );
}

async function PendingInvitations() {
    const invitations = await listPendingInvitations();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Pending invitations</CardTitle>
                <CardDescription>
                    View invitations that have not been answered yet.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <InvitationsTable invitations={invitations} />
            </CardContent>
        </Card>
    );
}
