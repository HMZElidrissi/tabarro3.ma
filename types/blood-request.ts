import { BloodGroup } from '@/types/enums';
import { City } from '@/types/city';
import { User } from '@/types/user';

export interface BloodRequest {
    id: number;
    description: string;
    bloodGroup: BloodGroup;
    city: City;
    cityId: number;
    location: string;
    phone: string;
    status: string;
    userId: string | null;
    createdAt: Date;
    updatedAt: Date;
    user: User | null;
}

/**
 * What the anonymous public page is allowed to know about a request.
 * No requester identity, no phone, no email. `canReveal` says whether a
 * contact exists and the request is still active.
 */
export interface PublicBloodRequest {
    id: number;
    description: string | null;
    bloodGroup: BloodGroup;
    cityId: number;
    location: string;
    status: string;
    createdAt: Date;
    canReveal: boolean;
}
