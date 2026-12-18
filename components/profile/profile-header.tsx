import { User } from '@/types/user';
import { getBloodGroupLabel } from '@/config/blood-group';
import { StatusDot } from '@/components/custom/status-dot';

interface ProfileHeaderProps {
    user: User;
    dict: any;
}

/** What a donor needs for their profile to be useful when a request matches. */
function getReadiness(user: User) {
    const checks = [
        { key: 'name', pass: !!user.name },
        { key: 'phone', pass: !!user.phone },
        { key: 'bloodGroup', pass: !!user.bloodGroup },
        { key: 'city', pass: !!user.cityId },
        { key: 'emailVerified', pass: !!user.emailVerifiedAt },
    ];
    const done = checks.filter(c => c.pass).length;
    return {
        done,
        total: checks.length,
        ready: done === checks.length,
        missing: checks.filter(c => !c.pass).map(c => c.key),
    };
}

export function ProfileHeader({ user, dict }: ProfileHeaderProps) {
    const readiness = getReadiness(user);
    const initials = (user.name || user.email)
        .split(' ')
        .map(part => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-6 border-b pb-8">
            <div className="flex min-w-0 items-center gap-4">
                <span
                    aria-hidden="true"
                    className="latin flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted font-display text-lg font-semibold text-foreground"
                >
                    {initials}
                </span>
                <div className="min-w-0">
                    <h1 className="truncate font-display text-2xl font-semibold text-foreground">
                        {user.name || user.email}
                    </h1>
                    {user.name && (
                        <p className="truncate text-sm text-muted-foreground">
                            {user.email}
                        </p>
                    )}
                </div>
            </div>

            <div className="text-end">
                {user.bloodGroup ? (
                    <p className="latin font-display text-5xl font-semibold leading-none text-brand-600 dark:text-brand-400">
                        {getBloodGroupLabel(user.bloodGroup, dict, 'request')}
                    </p>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        {dict.profile.noBloodGroup}
                    </p>
                )}
            </div>

            <div className="w-full space-y-2">
                {readiness.ready ? (
                    <StatusDot tone="live">
                        {dict.profile.readyToSaveLives}
                    </StatusDot>
                ) : (
                    <>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                            <p className="text-muted-foreground">
                                {dict.profile.missingFields}{' '}
                                <span className="text-foreground">
                                    {readiness.missing
                                        .map(key => dict.profile.missing[key])
                                        .join(' · ')}
                                </span>
                            </p>
                            <p className="latin text-xs tabular-nums text-muted-foreground">
                                {readiness.done}/{readiness.total}
                            </p>
                        </div>
                        <div
                            role="progressbar"
                            aria-label={dict.profile.profileComplete}
                            aria-valuemin={0}
                            aria-valuemax={readiness.total}
                            aria-valuenow={readiness.done}
                            className="h-1 max-w-sm overflow-hidden rounded-full bg-muted"
                        >
                            <div
                                className="h-full bg-brand-600"
                                style={{
                                    width: `${(readiness.done / readiness.total) * 100}%`,
                                }}
                            />
                        </div>
                    </>
                )}
            </div>
        </header>
    );
}
