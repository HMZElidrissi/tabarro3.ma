import { Skeleton } from '@/components/ui/skeleton';

/** Instant frame while a dashboard route's server work runs. */
export default function DashboardLoading() {
    return (
        <div className="w-full flex-1 space-y-4 p-8 pt-6" aria-busy="true">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-72" />
            <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-28 w-full" />
                ))}
            </div>
            <Skeleton className="h-72 w-full" />
        </div>
    );
}
