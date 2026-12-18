'use client';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { format } from 'date-fns';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { EmptyRow } from '@/components/dashboard/empty-row';
import { StatusDot, type StatusTone } from '@/components/custom/status-dot';
import { Loader2, MoreHorizontal, Copy } from 'lucide-react';
import { Campaign } from '@/types/campaign';
import { Role } from '@/types/enums';
import { CampaignParticipantsTable } from '@/components/campaigns/campaign-participants-table';
import { useToast } from '@/hooks/use-toast';

interface CampaignsTableProps {
    campaigns: Campaign[];
    onDeleteCampaign: (id: number) => void;
    onEditCampaign: (id: number) => void;
    userRole: Role;
    isLoading?: boolean;
    isDeleting?: boolean;
    organizationId?: string;
}

export function CampaignsTable({
    campaigns,
    onDeleteCampaign,
    onEditCampaign,
    userRole,
    isLoading = false,
    isDeleting = false,
    organizationId,
}: CampaignsTableProps) {
    const { toast } = useToast();

    const handleCopyLink = (campaignId: number) => {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
        const participateUrl = `${baseUrl}/participate?campaignId=${campaignId}`;
        navigator.clipboard.writeText(participateUrl);
        toast({
            title: 'Link copied',
            description: 'Participation link has been copied to clipboard',
        });
    };

    const getCampaignStatus = (startTime: Date, endTime: Date) => {
        const now = new Date();
        if (now < new Date(startTime)) return 'Upcoming';
        if (now > new Date(endTime)) return 'Completed';
        return 'In Progress';
    };

    const statusTone = (status: string): StatusTone =>
        status === 'In Progress'
            ? 'live'
            : status === 'Upcoming'
              ? 'upcoming'
              : 'closed';

    return (
        <div
            className={cn(
                'relative transition-opacity',
                isLoading && 'pointer-events-none opacity-50',
            )}
            aria-busy={isLoading}
        >
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Organization</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Start Time</TableHead>
                        <TableHead>End Time</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Participants</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {campaigns.map(campaign => {
                        const status = getCampaignStatus(
                            campaign.startTime,
                            campaign.endTime,
                        );
                        return (
                            <TableRow key={campaign.id}>
                                <TableCell className="font-medium">
                                    {campaign.name}
                                </TableCell>
                                <TableCell>
                                    {campaign.organization!.name}
                                </TableCell>
                                <TableCell>
                                    {campaign.city!.name} - {campaign.location}
                                </TableCell>
                                <TableCell>
                                    {format(
                                        new Date(campaign.startTime),
                                        'MMM d, yyyy',
                                    )}
                                </TableCell>
                                <TableCell>
                                    {format(
                                        new Date(campaign.endTime),
                                        'MMM d, yyyy',
                                    )}
                                </TableCell>
                                <TableCell>
                                    <StatusDot tone={statusTone(status)}>
                                        {status}
                                    </StatusDot>
                                </TableCell>
                                <TableCell>
                                    <CampaignParticipantsTable
                                        campaign={campaign}
                                    />
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                className="h-8 w-8 p-0"
                                                aria-label="Row actions"
                                            >
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    handleCopyLink(campaign.id)
                                                }
                                            >
                                                <Copy className="mr-2 h-4 w-4" />
                                                Copy participation link
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onEditCampaign(campaign.id)
                                                }
                                            >
                                                Edit details
                                            </DropdownMenuItem>
                                            {(userRole === Role.ADMIN ||
                                                (userRole ===
                                                    Role.ORGANIZATION &&
                                                    organizationId ===
                                                        campaign.organizationId) ||
                                                status === 'Upcoming') && (
                                                <DropdownMenuItem
                                                    className="text-destructive hover:text-destructive-dark"
                                                    onClick={() =>
                                                        onDeleteCampaign(
                                                            campaign.id,
                                                        )
                                                    }
                                                    disabled={isDeleting}
                                                >
                                                    {isDeleting ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                            Deleting...
                                                        </>
                                                    ) : (
                                                        'Delete campaign'
                                                    )}
                                                </DropdownMenuItem>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                    {campaigns.length === 0 && (
                        <EmptyRow colSpan={8} empty="No campaigns yet" />
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
