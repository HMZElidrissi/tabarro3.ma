import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { getBloodGroupLabel } from '@/config/blood-group';
import { BloodRequest } from '@/types/blood-request';
import { BloodGroup, Role } from '@/types/enums';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyRow } from '@/components/dashboard/empty-row';
import { StatusDot, type StatusTone } from '@/components/custom/status-dot';
import { Loader2, MoreHorizontal } from 'lucide-react';

interface BloodRequestsTableProps {
    requests: BloodRequest[];
    onDeleteRequest: (id: number) => void;
    onEditRequest: (id: number) => void;
    onMarkAsFulfilled?: (id: number) => void;
    userRole: Role;
    isLoading?: boolean;
    isDeleting?: boolean;
    isFulfilling?: boolean;
}

export function BloodRequestsTable({
    requests,
    onDeleteRequest,
    onEditRequest,
    onMarkAsFulfilled,
    userRole,
    isLoading = false,
    isDeleting = false,
    isFulfilling = false,
}: BloodRequestsTableProps) {
    const statusTone = (status: string): StatusTone =>
        status.toLowerCase() === 'active' ? 'live' : 'closed';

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
                        <TableHead>Description</TableHead>
                        <TableHead>Blood Group</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Requester</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {requests.map(request => (
                        <TableRow key={request.id}>
                            <TableCell className="font-medium whitespace-pre-line break-words max-w-xs">
                                {request.description || '—'}
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline">
                                    {request.bloodGroup === BloodGroup.UNKNOWN
                                        ? 'Any blood group'
                                        : getBloodGroupLabel(
                                              request.bloodGroup,
                                          )}
                                </Badge>
                            </TableCell>
                            <TableCell className="break-words max-w-xs">
                                {request.city.name} - {request.location}
                            </TableCell>
                            <TableCell>{request.phone}</TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    {request.user?.name || 'Admin Request'}
                                    {request.user?.deletedAt && (
                                        <Badge variant="secondary">
                                            Deleted user
                                        </Badge>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell>
                                <StatusDot
                                    tone={statusTone(request.status)}
                                    className="capitalize"
                                >
                                    {request.status.toLowerCase()}
                                </StatusDot>
                            </TableCell>
                            <TableCell>
                                {format(
                                    new Date(request.createdAt),
                                    'MMM d, yyyy',
                                )}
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
                                                onEditRequest(request.id)
                                            }
                                        >
                                            Edit details
                                        </DropdownMenuItem>
                                        {request.status !== 'fulfilled' &&
                                            onMarkAsFulfilled && (
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        onMarkAsFulfilled(
                                                            request.id,
                                                        )
                                                    }
                                                    disabled={isFulfilling}
                                                >
                                                    {isFulfilling ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                            Marking as
                                                            fulfilled...
                                                        </>
                                                    ) : (
                                                        'Mark as fulfilled'
                                                    )}
                                                </DropdownMenuItem>
                                            )}
                                        {(userRole === Role.ADMIN ||
                                            request.userId === null ||
                                            request.status === 'Pending') && (
                                            <DropdownMenuItem
                                                className="text-destructive hover:text-destructive-dark"
                                                onClick={() =>
                                                    onDeleteRequest(request.id)
                                                }
                                                disabled={isDeleting}
                                            >
                                                {isDeleting ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        Deleting...
                                                    </>
                                                ) : (
                                                    'Delete request'
                                                )}
                                            </DropdownMenuItem>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                    {requests.length === 0 && (
                        <EmptyRow colSpan={8} empty="No blood requests yet" />
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
