'use client';

import { startTransition, useActionState, useEffect } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { deleteBloodRequest } from '@/actions/request';
import { markAsFulfilled } from '@/actions/profile';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { BloodRequestsTable } from '@/components/requests/requests-table';
import { ActionState } from '@/auth/middleware';
import { BloodRequest } from '@/types/blood-request';
import { Role } from '@/types/enums';
import { PaginationControls } from '@/components/custom/pagination-controls';

interface BloodRequestsClientProps {
    requests: BloodRequest[];
    totalCount: number;
    userRole: Role;
}

const PAGE_SIZE = 10;

export default function BloodRequestsClient({
    requests,
    totalCount,
    userRole,
}: BloodRequestsClientProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const [deleteState, deleteAction, deletePending] = useActionState<
        ActionState,
        FormData
    >(deleteBloodRequest, { error: '', success: '' });

    const [fulfillState, fulfillAction, fulfillPending] = useActionState<
        ActionState,
        FormData
    >(markAsFulfilled, { error: '', success: '' });

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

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
            router.refresh();
        } else if (deleteState.error) {
            toast({
                title: 'Error',
                description: deleteState.error,
                variant: 'destructive',
            });
        }
    }, [deleteState, toast]);

    useEffect(() => {
        if (fulfillState.success) {
            toast({
                title: 'Success',
                description: fulfillState.success,
            });
            router.refresh();
        } else if (fulfillState.error) {
            toast({
                title: 'Error',
                description: fulfillState.error,
                variant: 'destructive',
            });
        }
    }, [fulfillState, toast]);

    const handleDelete = async (requestId: number) => {
        startTransition(async () => {
            const formData = new FormData();
            formData.append('id', requestId.toString());
            await deleteAction(formData);
        });
    };

    const handleMarkAsFulfilled = async (requestId: number) => {
        startTransition(async () => {
            const formData = new FormData();
            formData.append('id', requestId.toString());
            await fulfillAction(formData);
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Blood Requests</CardTitle>
                <CardDescription>
                    {totalCount} total requests found
                </CardDescription>
            </CardHeader>
            <CardContent>
                <BloodRequestsTable
                    requests={requests}
                    userRole={userRole}
                    onEditRequest={(requestId: number) => {
                        router.push(`/dashboard/requests/edit/${requestId}`);
                    }}
                    onDeleteRequest={handleDelete}
                    onMarkAsFulfilled={handleMarkAsFulfilled}
                    isDeleting={deletePending}
                    isFulfilling={fulfillPending}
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
        </Card>
    );
}
