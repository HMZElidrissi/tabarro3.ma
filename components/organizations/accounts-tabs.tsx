'use client';

import type { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export type AccountsTab = 'organizations' | 'admins' | 'pending';

interface AccountsTabsProps {
    tab: AccountsTab;
    counts: Record<AccountsTab, number>;
    children: ReactNode;
}

const LABELS: Record<AccountsTab, string> = {
    organizations: 'Organizations',
    admins: 'Admins',
    pending: 'Pending invitations',
};

/**
 * The tab lives in the URL, so only the open tab is fetched and rendered.
 * Switching tabs drops the other tab's search, filters and page.
 */
export function AccountsTabs({ tab, counts, children }: AccountsTabsProps) {
    const router = useRouter();
    const pathname = usePathname();

    return (
        <Tabs
            value={tab}
            onValueChange={value =>
                router.push(
                    value === 'organizations'
                        ? pathname
                        : `${pathname}?tab=${value}`,
                )
            }
            className="space-y-4"
        >
            <TabsList>
                {(Object.keys(LABELS) as AccountsTab[]).map(key => (
                    <TabsTrigger key={key} value={key}>
                        {LABELS[key]}
                        <span className="ms-2 text-xs tabular-nums text-muted-foreground">
                            {counts[key]}
                        </span>
                    </TabsTrigger>
                ))}
            </TabsList>
            <TabsContent value={tab} className="mt-0 space-y-4">
                {children}
            </TabsContent>
        </Tabs>
    );
}
