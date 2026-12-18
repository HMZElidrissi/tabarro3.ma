'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { TableCell, TableRow } from '@/components/ui/table';

const FILTER_KEYS = ['search', 'status', 'bloodGroup', 'region', 'cityId'];

/**
 * The empty row of a dashboard table. If filters are on, it says so and offers
 * a way out; otherwise it says the list is empty.
 */
export function EmptyRow({
    colSpan,
    empty,
}: {
    colSpan: number;
    /** What an empty list means, e.g. "No blood requests yet". */
    empty: string;
}) {
    const pathname = usePathname();
    const params = useSearchParams();
    const filtered = FILTER_KEYS.some(key => {
        const value = params.get(key);
        return value && value !== 'all';
    });

    return (
        <TableRow className="hover:bg-transparent">
            <TableCell colSpan={colSpan} className="h-40 text-center">
                <p className="text-sm font-medium text-foreground">
                    {filtered ? 'No results match these filters' : empty}
                </p>
                {filtered && (
                    <Link
                        href={pathname}
                        className="mt-1 inline-block text-sm text-brand-600 hover:underline dark:text-brand-400"
                    >
                        Clear filters
                    </Link>
                )}
            </TableCell>
        </TableRow>
    );
}
