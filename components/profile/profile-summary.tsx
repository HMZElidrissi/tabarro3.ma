import { BloodRequest } from '@/types/blood-request';
import { User } from '@/types/user';
import { StatusDot } from '@/components/custom/status-dot';

interface ProfileSummaryProps {
    user: User;
    bloodRequests: BloodRequest[];
    dict: any;
}

// Stored values are enum names (O_NEGATIVE), not labels (O-).
const RARE_GROUPS = ['O_NEGATIVE', 'AB_NEGATIVE', 'B_NEGATIVE', 'A_NEGATIVE'];

function getMilestones(user: User, requests: BloodRequest[], dict: any) {
    const fulfilled = requests.filter(r => r.status === 'fulfilled').length;
    const t = dict.profile.badges;

    return [
        {
            id: 'first-request',
            label: t.firstRequest,
            description: t.firstRequestDesc,
            earned: requests.length >= 1,
        },
        {
            id: 'life-saver',
            label: t.lifeSaver,
            description: t.lifeSaverDesc,
            earned: fulfilled >= 1,
        },
        {
            id: 'hero',
            label: t.hero,
            description: t.heroDesc,
            earned: fulfilled >= 3,
        },
        {
            id: 'rare-donor',
            label: t.rareDonor,
            description: t.rareDonorDesc,
            earned: RARE_GROUPS.includes(user.bloodGroup ?? ''),
        },
        {
            id: 'profile-complete',
            label: t.profileComplete,
            description: t.profileCompleteDesc,
            earned: !!user.phone && !!user.bloodGroup && !!user.cityId,
        },
        {
            id: 'community',
            label: t.community,
            description: t.communityDesc,
            earned: (user.participatedCampaigns?.length ?? 0) > 0,
        },
    ];
}

export function ProfileSummary({
    user,
    bloodRequests,
    dict,
}: ProfileSummaryProps) {
    const fulfilled = bloodRequests.filter(
        r => r.status === 'fulfilled',
    ).length;
    const milestones = getMilestones(user, bloodRequests, dict);
    const earned = milestones.filter(m => m.earned).length;

    return (
        <div className="space-y-8">
            <dl className="grid grid-cols-2 divide-x rtl:divide-x-reverse rounded-xl border">
                <div className="p-4">
                    <dt className="text-xs text-muted-foreground">
                        {dict.bloodRequests.myRequests}
                    </dt>
                    <dd className="latin mt-1 font-display text-3xl font-semibold tabular-nums">
                        {bloodRequests.length}
                    </dd>
                </div>
                <div className="p-4">
                    <dt className="text-xs text-muted-foreground">
                        {dict.bloodRequests.status.fulfilled}
                    </dt>
                    <dd className="latin mt-1 font-display text-3xl font-semibold tabular-nums">
                        {fulfilled}
                    </dd>
                </div>
            </dl>

            <section>
                <div className="mb-3 flex items-baseline justify-between gap-2">
                    <h2 className="text-sm font-medium text-foreground">
                        {dict.profile.achievementBadges}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        <span className="latin tabular-nums">
                            {earned}/{milestones.length}
                        </span>{' '}
                        {dict.profile.badgesEarned}
                    </p>
                </div>
                <ul className="divide-y">
                    {milestones.map(m => (
                        <li key={m.id} className="py-3 first:pt-0">
                            <StatusDot
                                tone={m.earned ? 'live' : 'closed'}
                                className={
                                    m.earned
                                        ? 'text-sm font-medium text-foreground'
                                        : 'text-sm'
                                }
                            >
                                {m.label}
                            </StatusDot>
                            <p className="ms-3 mt-0.5 text-xs text-muted-foreground">
                                {m.description}
                            </p>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
