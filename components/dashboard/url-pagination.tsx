'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PaginationControls } from '@/components/custom/pagination-controls';

/** Page links driven by the URL, for server-rendered lists. */
export function UrlPagination({ totalPages }: { totalPages: number }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    if (totalPages <= 1) return null;

    return (
        <div className="mt-4 flex justify-center">
            <PaginationControls
                totalPages={totalPages}
                onPageChange={page => {
                    const next = new URLSearchParams(searchParams);
                    next.set('page', String(page));
                    router.push(`${pathname}?${next.toString()}`);
                }}
            />
        </div>
    );
}
