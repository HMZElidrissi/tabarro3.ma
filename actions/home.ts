'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { maskContactsInText } from '@/lib/privacy';
import { BloodGroup } from '@/types/enums';
import { getUser } from '@/auth/session';
import type { PublicBloodRequest } from '@/types/blood-request';

export async function getBloodRequests(page: number = 1, limit: number = 9) {
    try {
        const safePage = Math.max(1, Math.floor(page) || 1);
        const safeLimit = Math.min(30, Math.max(1, Math.floor(limit) || 9));
        const skip = (safePage - 1) * safeLimit;

        const where = {
            OR: [{ userId: null }, { user: { deletedAt: null } }],
        };

        // This runs for anonymous visitors (and is callable as a server
        // action), so we select ONLY non-personal columns. Requester name,
        // email and phone never leave the server from here.
        const [rows, total] = await Promise.all([
            prisma.bloodRequest.findMany({
                where,
                select: {
                    id: true,
                    description: true,
                    bloodGroup: true,
                    cityId: true,
                    location: true,
                    status: true,
                    createdAt: true,
                    phone: true,
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: safeLimit,
            }),
            prisma.bloodRequest.count({ where }),
        ]);

        const requests: PublicBloodRequest[] = rows.map(
            ({ phone, description, ...r }) => {
                const active = r.status.toLowerCase() === 'active';
                return {
                    ...r,
                    bloodGroup: r.bloodGroup as BloodGroup,
                    // Phone numbers and emails typed into the text are masked
                    // for every status. Names in free text can't be detected.
                    description: maskContactsInText(description),
                    canReveal: active && !!phone,
                };
            },
        );

        return {
            requests,
            total,
            totalPages: Math.ceil(total / safeLimit),
            currentPage: safePage,
        };
    } catch (error) {
        console.error('Error fetching blood requests:', error);
        throw new Error('Failed to fetch blood requests');
    }
}

export async function getCampaigns(
    page: number = 1,
    limit: number = 9,
    filters?: { regionId?: string; cityId?: string },
) {
    try {
        const where: any = {};

        if (filters?.regionId) {
            where.city = { regionId: Number(filters.regionId) };
        }
        if (filters?.cityId) {
            where.cityId = Number(filters.cityId);
        }

        // Get all campaigns first to sort them properly
        const allCampaigns = await prisma.campaign.findMany({
            where,
            include: {
                city: {
                    include: {
                        region: true,
                    },
                },
                organization: {
                    select: {
                        name: true,
                        email: true,
                        phone: true,
                    },
                },
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        const now = new Date();

        // Sort campaigns by priority and explicit order within each group
        const sortedCampaigns = allCampaigns.sort((a, b) => {
            const aStart = new Date(a.startTime);
            const aEnd = new Date(a.endTime);
            const bStart = new Date(b.startTime);
            const bEnd = new Date(b.endTime);

            const aIsOngoing = aStart <= now && aEnd >= now;
            const bIsOngoing = bStart <= now && bEnd >= now;
            const aIsUpcoming = aStart > now;
            const bIsUpcoming = bStart > now;

            const aCategory = aIsOngoing ? 0 : aIsUpcoming ? 1 : 2; // 0 ongoing, 1 upcoming, 2 past
            const bCategory = bIsOngoing ? 0 : bIsUpcoming ? 1 : 2;

            if (aCategory !== bCategory) return aCategory - bCategory;

            // Within same category, apply specific ordering
            switch (aCategory) {
                case 0: {
                    // Ongoing: ending soonest first; tie by earliest start
                    const endDiff = aEnd.getTime() - bEnd.getTime();
                    if (endDiff !== 0) return endDiff;
                    return aStart.getTime() - bStart.getTime();
                }
                case 1: {
                    // Upcoming: starting soonest first
                    return aStart.getTime() - bStart.getTime();
                }
                case 2: {
                    // Past: most recently ended first
                    return bEnd.getTime() - aEnd.getTime();
                }
                default:
                    return 0;
            }
        });

        const total = sortedCampaigns.length;
        const totalPages = Math.ceil(total / limit);
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const campaigns = sortedCampaigns.slice(startIndex, endIndex);

        return {
            campaigns,
            total,
            totalPages,
            currentPage: page,
        };
    } catch (error) {
        console.error('Error fetching campaigns:', error);
        throw error;
    }
}

export async function participateInCampaign(
    campaignId: number,
    _userId?: string,
) {
    // The participant is always the signed-in caller, never a client-supplied id.
    const user = await getUser();
    if (!user) throw new Error('Not authorized');
    try {
        await prisma.campaignParticipant.create({
            data: {
                campaignId: campaignId,
                userId: user.id,
            },
        });

        revalidatePath('/campaigns');
        return { success: true };
    } catch (error) {
        console.error('Error participating in campaign:', error);
        throw new Error('Failed to participate in campaign');
    }
}
