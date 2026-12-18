'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User } from '@/types/user';
import { format } from 'date-fns';
import { BloodGroup } from '@/types/enums';
import { Droplets } from 'lucide-react';
import { getBloodGroupLabel } from '@/config/blood-group';

interface RecentParticipantsProps {
    participants: User[];
}

const getInitials = (name: string | null) => {
    if (!name) return '??';
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

export function RecentParticipants({ participants }: RecentParticipantsProps) {
    return (
        <div className="space-y-6 w-full">
            {participants.map(participant => (
                <div key={participant.id} className="flex items-center">
                    <Avatar className="h-9 w-9">
                        <AvatarFallback>
                            {getInitials(participant.name)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="ml-4 space-y-1">
                        <p className="text-sm font-medium leading-none">
                            {participant.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Joined{' '}
                            {format(
                                new Date(participant.createdAt),
                                'MMM d, yyyy',
                            )}
                        </p>
                    </div>
                    <div className="ml-auto flex items-center">
                        {participant.bloodGroup && (
                            <div className="flex items-center font-medium text-muted-foreground">
                                <Droplets className="me-1 h-4 w-4" />
                                <span className="latin">
                                    {getBloodGroupLabel(participant.bloodGroup)}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            ))}
            {participants.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-4">
                    No recent participants
                </div>
            )}
        </div>
    );
}
