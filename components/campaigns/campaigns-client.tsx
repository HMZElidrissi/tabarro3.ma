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
import { deleteCampaign } from '@/actions/campaign';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { CampaignsTable } from '@/components/campaigns/campaigns-table';
import { ActionState } from '@/auth/middleware';
import { Campaign } from '@/types/campaign';
import { Role } from '@/types/enums';
import { PaginationControls } from '@/components/custom/pagination-controls';

interface CampaignsClientProps {
    campaigns: Campaign[];
    totalCount: number;
    userRole: Role;
    organizationId?: string;
}

const PAGE_SIZE = 10;

export default function CampaignsClient({
    campaigns,
    totalCount,
    userRole,
    organizationId,
}: CampaignsClientProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const [deleteState, deleteAction, deletePending] = useActionState<
        ActionState,
        FormData
    >(deleteCampaign, { error: '', success: '' });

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
            router.refresh();
        } else if (deleteState.error) {
            toast({
                title: 'Error',
                description: deleteState.error,
                variant: 'destructive',
            });
        }
    }, [deleteState, toast]);

    const handleDelete = async (campaignId: number) => {
        startTransition(async () => {
            const formData = new FormData();
            formData.append('id', campaignId.toString());
            await deleteAction(formData);
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Campaigns</CardTitle>
                <CardDescription>
                    {totalCount} total campaigns found
                </CardDescription>
            </CardHeader>
            <CardContent>
                <CampaignsTable
                    campaigns={campaigns}
                    userRole={userRole}
                    onEditCampaign={(campaignId: number) => {
                        router.push(`/dashboard/campaigns/edit/${campaignId}`);
                    }}
                    onDeleteCampaign={handleDelete}
                    isDeleting={deletePending}
                    organizationId={organizationId}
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
