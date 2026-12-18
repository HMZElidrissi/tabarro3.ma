import {
    AccountsParams,
    AccountsView,
} from '@/components/organizations/accounts-view';

export default function OrganizationsPage({
    searchParams,
}: {
    searchParams: Promise<AccountsParams>;
}) {
    return <AccountsView searchParams={searchParams} />;
}
