import { format } from 'date-fns';
import { EmptyRow } from '@/components/dashboard/empty-row';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

interface PendingInvitation {
    id: string;
    email: string;
    role: string;
    invitedAt: Date;
    expiresAt: Date;
    inviter: { name: string | null; email: string };
}

export function InvitationsTable({
    invitations,
}: {
    invitations: PendingInvitation[];
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Invited by</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead>Expires</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {invitations.map(invitation => (
                    <TableRow key={invitation.id}>
                        <TableCell>{invitation.email}</TableCell>
                        <TableCell className="capitalize text-muted-foreground">
                            {invitation.role.toLowerCase()}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                            {invitation.inviter.name ||
                                invitation.inviter.email}
                        </TableCell>
                        <TableCell className="tabular-nums text-muted-foreground">
                            {format(
                                new Date(invitation.invitedAt),
                                'MMM d, yyyy',
                            )}
                        </TableCell>
                        <TableCell className="tabular-nums text-muted-foreground">
                            {format(
                                new Date(invitation.expiresAt),
                                'MMM d, yyyy',
                            )}
                        </TableCell>
                    </TableRow>
                ))}
                {invitations.length === 0 && (
                    <EmptyRow colSpan={5} empty="No pending invitations" />
                )}
            </TableBody>
        </Table>
    );
}
