'use client';

import { useActionState, useEffect, useState, startTransition } from 'react';
import { useRouter } from 'next/navigation';
import { MoreHorizontal } from 'lucide-react';
import { format } from 'date-fns';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { EmptyRow } from '@/components/dashboard/empty-row';
import {
    removeOrganization,
    updateOrganizationRole,
} from '@/actions/organization';
import { ActionState } from '@/auth/middleware';
import { useToast } from '@/hooks/use-toast';
import { Role } from '@/types/enums';
import type { AccountKind } from '@/lib/accounts';

export interface AccountRow {
    id: string;
    name: string | null;
    email: string;
    createdAt: Date | string;
    city: {
        id: number;
        name: string;
        region: { id: number; name: string } | null;
    } | null;
}

interface AccountsTableProps {
    kind: AccountKind;
    accounts: AccountRow[];
    currentUserId: string;
}

const COPY = {
    organizations: {
        singular: 'organization',
        switchLabel: 'Make admin',
        switchTo: Role.ADMIN,
        switchTitle: 'Make this organization an admin?',
        switchBody:
            'They will get full access to the dashboard, including participants, requests and every organization.',
        empty: 'No organizations yet',
    },
    admins: {
        singular: 'admin',
        switchLabel: 'Make organization',
        switchTo: Role.ORGANIZATION,
        switchTitle: 'Make this admin an organization?',
        switchBody:
            'They will lose admin access and only see their own campaigns and participants.',
        empty: 'No admins yet',
    },
} as const;

export function AccountsTable({
    kind,
    accounts,
    currentUserId,
}: AccountsTableProps) {
    const router = useRouter();
    const { toast } = useToast();
    const copy = COPY[kind];
    const showLocation = kind === 'organizations';

    const [pending, setPending] = useState<{
        type: 'switch' | 'remove';
        account: AccountRow;
    } | null>(null);

    const [roleState, roleAction, rolePending] = useActionState<
        ActionState,
        FormData
    >(updateOrganizationRole, { error: '' });
    const [removeState, removeAction, removePending] = useActionState<
        ActionState,
        FormData
    >(removeOrganization, { error: '' });

    useEffect(() => {
        for (const state of [roleState, removeState]) {
            if (state.error) {
                toast({
                    title: 'Error',
                    description: state.error,
                    variant: 'destructive',
                });
            } else if (state.success) {
                toast({ title: 'Success', description: state.success });
                setPending(null);
                router.refresh();
            }
        }
    }, [roleState, removeState, toast, router]);

    const confirm = () => {
        if (!pending) return;
        const data = new FormData();
        data.append('userId', pending.account.id);
        if (pending.type === 'switch') {
            data.append('role', copy.switchTo);
            startTransition(() => roleAction(data));
        } else {
            startTransition(() => removeAction(data));
        }
    };

    const busy = rolePending || removePending;
    const columns = showLocation ? 5 : 4;

    return (
        <>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        {showLocation && <TableHead>Location</TableHead>}
                        <TableHead>Joined</TableHead>
                        <TableHead className="w-12">
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {accounts.map(account => {
                        const isSelf = account.id === currentUserId;
                        return (
                            <TableRow key={account.id}>
                                <TableCell className="font-medium">
                                    {account.name || '—'}
                                    {isSelf && (
                                        <span className="ms-2 text-xs font-normal text-muted-foreground">
                                            You
                                        </span>
                                    )}
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    {account.email}
                                </TableCell>
                                {showLocation && (
                                    <TableCell>
                                        {account.city ? (
                                            <div className="text-sm">
                                                <div>{account.city.name}</div>
                                                <div className="text-muted-foreground">
                                                    {account.city.region?.name}
                                                </div>
                                            </div>
                                        ) : (
                                            '—'
                                        )}
                                    </TableCell>
                                )}
                                <TableCell className="text-muted-foreground tabular-nums">
                                    {format(
                                        new Date(account.createdAt),
                                        'MMM d, yyyy',
                                    )}
                                </TableCell>
                                <TableCell>
                                    {!isSelf && (
                                        <DropdownMenu modal={false}>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0"
                                                    aria-label="Row actions"
                                                    disabled={busy}
                                                >
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        setPending({
                                                            type: 'switch',
                                                            account,
                                                        })
                                                    }
                                                >
                                                    {copy.switchLabel}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    className="text-destructive"
                                                    onClick={() =>
                                                        setPending({
                                                            type: 'remove',
                                                            account,
                                                        })
                                                    }
                                                >
                                                    Remove {copy.singular}
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                    {accounts.length === 0 && (
                        <EmptyRow colSpan={columns} empty={copy.empty} />
                    )}
                </TableBody>
            </Table>

            <AlertDialog
                open={pending !== null}
                onOpenChange={open => !open && setPending(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {pending?.type === 'remove'
                                ? `Remove this ${copy.singular}?`
                                : copy.switchTitle}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {pending?.account.email}
                            {' — '}
                            {pending?.type === 'remove'
                                ? 'Their account will be deactivated and they will no longer be able to sign in.'
                                : copy.switchBody}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={busy}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={e => {
                                e.preventDefault();
                                confirm();
                            }}
                            disabled={busy}
                            className={
                                pending?.type === 'remove'
                                    ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                                    : undefined
                            }
                        >
                            {busy
                                ? 'Working…'
                                : pending?.type === 'remove'
                                  ? 'Remove'
                                  : 'Confirm'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
