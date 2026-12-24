import { redirect } from 'next/navigation';
import { getUser } from '@/auth/session';
import { Role } from '@/types/enums';
import { DashboardShell } from '@/components/dashboard/shell';
import EmailWorkspace from '@/components/emails/email-workspace';

export default async function EmailsPage() {
    const user = await getUser();

    if (!user) redirect('/sign-in');
    // The sidebar only lists this page for admins; enforce it here too.
    if (user.role !== Role.ADMIN) redirect('/dashboard');

    return (
        <DashboardShell
            header="Emails"
            description="Preview a template, send yourself a test, or write a one-off message."
        >
            <EmailWorkspace />
        </DashboardShell>
    );
}
