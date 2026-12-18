import { CheckCircle, Pencil, Trash2 } from 'lucide-react';
import { BloodRequest } from '@/types/blood-request';
import { Button } from '@/components/ui/button';
import { StatusDot } from '@/components/custom/status-dot';
import { getBloodGroupLabel } from '@/config/blood-group';
import { getLocation } from '@/config/locations';
import { cn, formatDate } from '@/lib/utils';

interface ProfileRequestCardProps {
    request: BloodRequest;
    dict: any;
    locale: string;
    isRTL?: boolean;
    onFulfill: (request: BloodRequest) => void;
    onEdit: (request: BloodRequest) => void;
    onDelete: (request: BloodRequest) => void;
    fulfillPending: boolean;
    deletePending: boolean;
}

/** One of the donor's own requests. Same vocabulary as the public request card. */
export function ProfileRequestCard({
    request,
    dict,
    locale,
    isRTL,
    onFulfill,
    onEdit,
    onDelete,
    fulfillPending,
    deletePending,
}: ProfileRequestCardProps) {
    const isActive = request.status === 'active';
    const location = getLocation(request.city.id, isRTL);
    const status = request.status.toLowerCase();

    return (
        <article
            className={cn(
                'flex flex-col gap-4 rounded-xl border p-5',
                isActive ? 'bg-card' : 'bg-muted/30',
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <span
                    className={cn(
                        'latin font-display text-4xl font-semibold leading-none',
                        isActive
                            ? 'text-brand-600 dark:text-brand-400'
                            : 'text-muted-foreground',
                    )}
                >
                    {getBloodGroupLabel(request.bloodGroup, dict, 'request')}
                </span>
                <StatusDot tone={isActive ? 'live' : 'closed'} className="pt-1">
                    {dict.bloodRequests.status[status] ?? request.status}
                </StatusDot>
            </div>

            <div>
                <h3 className="font-medium text-foreground">
                    {location?.cityName ?? request.city.name}
                </h3>
                {location?.regionName && (
                    <p className="text-sm text-muted-foreground">
                        {location.regionName}
                    </p>
                )}
            </div>

            {request.description && (
                <p
                    dir="auto"
                    className="line-clamp-3 text-sm leading-relaxed text-muted-foreground"
                >
                    {request.description}
                </p>
            )}

            <p className="text-xs text-muted-foreground">
                <span className="latin tabular-nums">
                    {formatDate(
                        new Date(request.createdAt).toISOString(),
                        locale,
                    )}
                </span>
                {request.phone && (
                    <>
                        {' · '}
                        <span className="latin" dir="ltr">
                            {request.phone}
                        </span>
                    </>
                )}
            </p>

            <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-4">
                {isActive && (
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => onFulfill(request)}
                        disabled={fulfillPending}
                    >
                        <CheckCircle className="h-4 w-4" />
                        {dict.bloodRequests.markAsFulfilled}
                    </Button>
                )}
                <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => onEdit(request)}
                >
                    <Pencil className="h-4 w-4" />
                    {dict.bloodRequests.editRequest}
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => onDelete(request)}
                    disabled={deletePending}
                >
                    <Trash2 className="h-4 w-4" />
                    {dict.common.delete}
                </Button>
            </div>
        </article>
    );
}
