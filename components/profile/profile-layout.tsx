import { User } from '@/types/user';
import { BloodRequest } from '@/types/blood-request';
import { ProfileHeader } from '@/components/profile/profile-header';
import { ProfileRequests } from '@/components/profile/profile-requests';
import { ProfileSummary } from '@/components/profile/profile-summary';
import { DeleteAccountSection } from '@/components/profile/delete-account-section';

interface ProfileLayoutProps {
    user: User;
    bloodRequests: BloodRequest[];
    dict: any;
    locale: string;
    isRTL?: boolean;
}

/** Identity on top, the work (requests, account) beside a quiet summary rail. */
export function ProfileLayout({
    user,
    bloodRequests,
    dict,
    locale,
    isRTL,
}: ProfileLayoutProps) {
    return (
        <div className="space-y-10 py-10">
            <ProfileHeader user={user} dict={dict} />

            <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
                <ProfileRequests
                    user={user}
                    bloodRequests={bloodRequests}
                    dict={dict}
                    locale={locale}
                    isRTL={isRTL}
                />

                <aside className="space-y-8 lg:sticky lg:top-6">
                    <ProfileSummary
                        user={user}
                        bloodRequests={bloodRequests}
                        dict={dict}
                    />
                    <DeleteAccountSection dict={dict} />
                </aside>
            </div>
        </div>
    );
}
