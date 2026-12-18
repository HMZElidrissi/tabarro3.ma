import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

/** Shown while a list page streams its data in. Same frame as the real card. */
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
    return (
        <Card aria-busy="true">
            <CardHeader className="space-y-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-56" />
            </CardHeader>
            <CardContent className="space-y-3">
                <Skeleton className="h-9 w-full" />
                {Array.from({ length: rows }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                ))}
            </CardContent>
        </Card>
    );
}
