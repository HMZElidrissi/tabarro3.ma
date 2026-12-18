import { Skeleton } from '@/components/ui/skeleton';

/** Same frame as the profile: header, then requests beside a summary rail. */
export default function ProfileLoading() {
    return (
        <div
            className="mx-auto w-full max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8"
            aria-busy="true"
        >
            <div className="flex items-center justify-between gap-6 border-b pb-8">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-14 w-14 rounded-full" />
                    <div className="space-y-2">
                        <Skeleton className="h-7 w-48" />
                        <Skeleton className="h-4 w-56" />
                    </div>
                </div>
                <Skeleton className="h-12 w-20" />
            </div>

            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
                <div className="space-y-6">
                    <Skeleton className="h-9 w-72" />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Skeleton className="h-56 w-full rounded-xl" />
                        <Skeleton className="h-56 w-full rounded-xl" />
                    </div>
                </div>
                <div className="space-y-8">
                    <Skeleton className="h-24 w-full rounded-xl" />
                    <Skeleton className="h-72 w-full rounded-xl" />
                </div>
            </div>
        </div>
    );
}
