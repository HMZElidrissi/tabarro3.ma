import { BreadcrumbNav } from '@/components/dashboard/breadcrumb-nav';

interface DashboardShellProps {
    children: React.ReactNode;
    header?: string;
    description?: string;
    toolbar?: React.ReactNode;
}

export function DashboardShell({
    children,
    header,
    description,
    toolbar,
}: DashboardShellProps) {
    return (
        <div className="w-full flex-1 space-y-4">
            <BreadcrumbNav />

            <div className="space-y-6 p-8 pt-2">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        {header && (
                            <h1 className="font-display text-3xl font-semibold tracking-tight">
                                {header}
                            </h1>
                        )}
                        {description && (
                            <p className="text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {toolbar}
                </div>
                {children}
            </div>
        </div>
    );
}
