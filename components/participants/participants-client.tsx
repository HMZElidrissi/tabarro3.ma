'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
    deleteParticipant,
    verifyParticipantEmail,
} from '@/actions/participant';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { ParticipantsTable } from '@/components/participants/participants-table';
import { ActionState } from '@/auth/middleware';
import { User } from '@/types/user';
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
import { PaginationControls } from '@/components/custom/pagination-controls';

interface ParticipantsClientProps {
    participants: User[];
    totalCount: number;
}

const PAGE_SIZE = 10;

export default function ParticipantsClient({
    participants,
    totalCount,
}: ParticipantsClientProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const [deleteState, deleteAction, deletePending] = useActionState<
        ActionState,
        FormData
    >(deleteParticipant, { error: '', success: '' });

    const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
    const [verifyTarget, setVerifyTarget] = useState<User | null>(null);
    const [verifyState, verifyAction, verifyPending] = useActionState<
        ActionState,
        FormData
    >(verifyParticipantEmail, { error: '', success: '' });

    useEffect(() => {
        if (verifyState.success) {
            toast({ title: 'Success', description: verifyState.success });
            setVerifyTarget(null);
            router.refresh();
        } else if (verifyState.error) {
            toast({
                title: 'Error',
                description: verifyState.error,
                variant: 'destructive',
            });
            setVerifyTarget(null);
        }
    }, [verifyState, toast, router]);

    const confirmVerify = () => {
        if (!verifyTarget) return;
        const formData = new FormData();
        formData.append('id', verifyTarget.id);
        startTransition(() => verifyAction(formData));
    };

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

    // Create query string helper
    const createQueryString = (params: Record<string, string>) => {
        const newParams = new URLSearchParams(searchParams);
        Object.entries(params).forEach(([key, value]) => {
            if (!value) {
                newParams.delete(key);
            } else {
                newParams.set(key, value);
            }
        });
        return newParams.toString();
    };

    // Handle page change
    const handlePageChange = (page: number) => {
        router.push(
            `${pathname}?${createQueryString({
                page: page.toString(),
            })}`,
        );
    };

    useEffect(() => {
        if (deleteState.success) {
            toast({
                title: 'Success',
                description: deleteState.success,
            });
            setDeleteTarget(null);
            router.refresh();
        } else if (deleteState.error) {
            toast({
                title: 'Error',
                description: deleteState.error,
                variant: 'destructive',
            });
            setDeleteTarget(null);
        }
    }, [deleteState, toast, router]);

    const confirmDelete = () => {
        if (!deleteTarget) return;
        const formData = new FormData();
        formData.append('id', deleteTarget.id);
        startTransition(() => deleteAction(formData));
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Participants</CardTitle>
                <CardDescription>
                    {totalCount} total participants found
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ParticipantsTable
                    participants={participants}
                    onEditParticipant={(participantId: string) => {
                        router.push(
                            `/dashboard/participants/edit/${participantId}`,
                        );
                    }}
                    onVerifyEmail={setVerifyTarget}
                    onDeleteParticipant={setDeleteTarget}
                    isLoading={deletePending || verifyPending}
                />

                {totalPages > 1 && (
                    <div className="mt-4 flex justify-center">
                        <PaginationControls
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    </div>
                )}
            </CardContent>

            <AlertDialog
                open={deleteTarget !== null}
                onOpenChange={open => !open && setDeleteTarget(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Delete this participant?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {deleteTarget?.name || deleteTarget?.email}
                            {deleteTarget?.name &&
                                ` (${deleteTarget.email})`}{' '}
                            will no longer be able to sign in, and their account
                            will be removed from the platform.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deletePending}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={e => {
                                e.preventDefault();
                                confirmDelete();
                            }}
                            disabled={deletePending}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deletePending ? 'Deleting…' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog
                open={verifyTarget !== null}
                onOpenChange={open => !open && setVerifyTarget(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Mark this email as verified?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {verifyTarget?.email} will be treated as confirmed
                            without the participant clicking a link. Only do
                            this if you know the address is theirs.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={verifyPending}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={e => {
                                e.preventDefault();
                                confirmVerify();
                            }}
                            disabled={verifyPending}
                        >
                            {verifyPending ? 'Verifying…' : 'Mark as verified'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}
