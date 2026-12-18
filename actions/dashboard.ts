'use server';

import { prisma } from '@/lib/prisma';
import { Role } from '@/types/enums';
import { getUser } from '@/auth/session';
import { getLocation } from '@/config/locations';
import {
    startOfMonth,
    endOfMonth,
    subMonths,
    startOfYear,
    endOfYear,
    eachMonthOfInterval,
    format,
} from 'date-fns';

/**
 * These are exported server actions, so callers can pass anything. Identity and
 * role always come from the session; the userId/userRole arguments are kept for
 * compatibility but ignored.
 */
async function requireStaff() {
    const user = await getUser();
    if (
        !user ||
        (user.role !== Role.ADMIN && user.role !== Role.ORGANIZATION)
    ) {
        throw new Error('Not authorized');
    }
    return { userId: user.id, userRole: user.role as Role };
}

export async function getDashboardStats(_userId?: string, _userRole?: Role) {
    const { userId, userRole } = await requireStaff();
    const now = new Date();
    const startOfThisMonth = startOfMonth(now);
    const endOfThisMonth = endOfMonth(now);
    const startOfLastMonth = startOfMonth(subMonths(now, 1));
    const endOfLastMonth = endOfMonth(subMonths(now, 1));

    if (userRole === Role.ADMIN) {
        // Get admin stats
        const [
            totalParticipants,
            lastMonthParticipants,
            totalOrganizations,
            totalCampaigns,
            totalBloodRequests,
            unknownBloodGroupCount,
            thisMonthParticipants,
        ] = await Promise.all([
            prisma.user.count({
                where: {
                    role: Role.PARTICIPANT,
                    deletedAt: null,
                },
            }),
            prisma.user.count({
                where: {
                    role: Role.PARTICIPANT,
                    createdAt: {
                        gte: startOfLastMonth,
                        lte: endOfLastMonth,
                    },
                    deletedAt: null,
                },
            }),
            prisma.user.count({
                where: {
                    role: Role.ORGANIZATION,
                    deletedAt: null,
                },
            }),
            prisma.campaign.count(),
            prisma.bloodRequest.count({
                where: {
                    status: 'active',
                },
            }),
            prisma.user.count({
                where: {
                    role: Role.PARTICIPANT,
                    bloodGroup: 'UNKNOWN',
                    deletedAt: null,
                },
            }),
            prisma.user.count({
                where: {
                    role: Role.PARTICIPANT,
                    createdAt: {
                        gte: startOfThisMonth,
                        lte: endOfThisMonth,
                    },
                    deletedAt: null,
                },
            }),
        ]);

        // Calculate percentage change
        const previousChange =
            lastMonthParticipants > 0
                ? Math.round(
                      ((thisMonthParticipants - lastMonthParticipants) /
                          lastMonthParticipants) *
                          100,
                  )
                : 0;

        return {
            totalParticipants,
            totalOrganizations,
            totalCampaigns,
            totalBloodRequests,
            previousChange,
            unknownBloodGroupCount,
        };
    } else {
        // Get organization stats
        const [
            activeCampaigns,
            upcomingCampaigns,
            totalCampaigns,
            totalParticipants,
        ] = await Promise.all([
            prisma.campaign.count({
                where: {
                    organizationId: userId,
                    startTime: { lte: now },
                    endTime: { gte: now },
                },
            }),
            prisma.campaign.count({
                where: {
                    organizationId: userId,
                    startTime: { gt: now },
                },
            }),
            prisma.campaign.count({
                where: {
                    organizationId: userId,
                },
            }),
            prisma.campaignParticipant.count({
                where: {
                    campaign: {
                        organizationId: userId,
                    },
                },
            }),
        ]);

        return {
            activeCampaigns,
            upcomingCampaigns,
            totalCampaigns,
            totalParticipants,
        };
    }
}

export async function getRecentParticipants() {
    const { userRole } = await requireStaff();
    if (userRole !== Role.ADMIN) throw new Error('Not authorized');
    return prisma.user.findMany({
        where: {
            role: Role.PARTICIPANT,
            deletedAt: null,
        },
        orderBy: {
            createdAt: 'desc',
        },
        take: 5,
        select: {
            id: true,
            name: true,
            email: true,
            bloodGroup: true,
            createdAt: true,
        },
    });
}

export async function getParticipantsPerCity(
    _userId?: string,
    _userRole?: Role,
) {
    const { userRole } = await requireStaff();
    if (userRole !== Role.ADMIN) throw new Error('Not authorized');
    // Get participants grouped by city
    const participantsByCity = await prisma.user.groupBy({
        by: ['cityId'],
        where: {
            role: Role.PARTICIPANT,
            deletedAt: null,
            cityId: {
                not: null,
            },
        },
        _count: {
            id: true,
        },
        orderBy: {
            _count: {
                id: 'desc',
            },
        },
        take: 10, // Limit to top 10 cities
    });

    // Get city names for the grouped data
    const cityIds = participantsByCity.map(item => item.cityId!);
    const cities = await prisma.city.findMany({
        where: {
            id: {
                in: cityIds,
            },
        },
        select: {
            id: true,
            name: true,
        },
    });

    // Create a map for easy lookup
    const cityMap = new Map(cities.map(city => [city.id, city.name]));

    // Format the data
    const labels = participantsByCity.map(
        item => cityMap.get(item.cityId!) || 'Unknown',
    );
    const data = participantsByCity.map(item => item._count.id);

    return {
        labels,
        data,
    };
}

export async function getParticipantsPerRegion(
    _userId?: string,
    _userRole?: Role,
) {
    const { userRole } = await requireStaff();
    if (userRole !== Role.ADMIN) throw new Error('Not authorized');

    // One grouped query (≈100 rows) instead of loading every participant.
    const byCity = await prisma.user.groupBy({
        by: ['cityId'],
        where: {
            role: Role.PARTICIPANT,
            deletedAt: null,
            cityId: { not: null },
        },
        _count: { _all: true },
    });

    const regionCounts = new Map<string, number>();
    for (const row of byCity) {
        const region = getLocation(row.cityId!)?.regionName;
        if (region) {
            regionCounts.set(
                region,
                (regionCounts.get(region) || 0) + row._count._all,
            );
        }
    }

    const sorted = Array.from(regionCounts.entries()).sort(
        (a, b) => b[1] - a[1],
    );
    return {
        labels: sorted.map(([name]) => name),
        data: sorted.map(([, count]) => count),
    };
}

export async function getLatestCampaignParticipants(
    _userId?: string,
    _userRole?: Role,
    limit: number = 10,
) {
    const { userId, userRole } = await requireStaff();
    limit = Math.min(Math.max(1, limit), 50);
    const participants = await prisma.campaignParticipant.findMany({
        where:
            userRole === Role.ORGANIZATION
                ? {
                      campaign: {
                          organizationId: userId,
                      },
                      user: { deletedAt: null },
                  }
                : { user: { deletedAt: null } },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    bloodGroup: true,
                    city: {
                        select: {
                            id: true,
                            name: true,
                            regionId: true,
                        },
                    },
                },
            },
            campaign: {
                select: {
                    id: true,
                    name: true,
                    location: true,
                    startTime: true,
                    organization: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: 'desc',
        },
        take: limit,
    });

    return participants;
}

export async function getParticipantAnalytics(
    _userId?: string,
    _userRole?: Role,
) {
    const { userId, userRole } = await requireStaff();

    // Only the three columns the charts need; city names come from config.
    const participants = await prisma.campaignParticipant.findMany({
        where:
            userRole === Role.ORGANIZATION
                ? {
                      campaign: { organizationId: userId },
                      user: { deletedAt: null },
                  }
                : { user: { deletedAt: null } },
        select: {
            createdAt: true,
            user: { select: { bloodGroup: true, cityId: true } },
        },
    });

    const bloodGroupCounts = new Map<string, number>();
    const cityCounts = new Map<string, number>();
    for (const p of participants) {
        const bg = p.user.bloodGroup;
        if (bg) bloodGroupCounts.set(bg, (bloodGroupCounts.get(bg) || 0) + 1);
        const city =
            (p.user.cityId && getLocation(p.user.cityId)?.cityName) ||
            'Unknown';
        cityCounts.set(city, (cityCounts.get(city) || 0) + 1);
    }

    // Participation trend: last 7 days
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);
    const trendData = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        trendData.set(format(date, 'MMM dd'), 0);
    }
    for (const p of participants) {
        const createdAt = new Date(p.createdAt);
        if (createdAt >= sevenDaysAgo) {
            const key = format(createdAt, 'MMM dd');
            trendData.set(key, (trendData.get(key) || 0) + 1);
        }
    }

    const topCities = Array.from(cityCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    return {
        bloodGroups: {
            labels: Array.from(bloodGroupCounts.keys()),
            counts: Array.from(bloodGroupCounts.values()),
        },
        cities: {
            labels: topCities.map(([name]) => name),
            counts: topCities.map(([, count]) => count),
        },
        participationTrend: {
            labels: Array.from(trendData.keys()),
            counts: Array.from(trendData.values()),
        },
    };
}

interface CampaignParticipantsParams {
    page: number;
    pageSize: number;
    search?: string;
    bloodGroup?: string;
    region?: string;
    cityId?: string;
}

/** Filtered, paginated campaign participants, all done in the database. */
export async function getCampaignParticipants({
    page,
    pageSize,
    search = '',
    bloodGroup,
    region,
    cityId,
}: CampaignParticipantsParams) {
    const { userId, userRole } = await requireStaff();
    pageSize = Math.min(Math.max(1, pageSize), 50);
    page = Math.max(1, page);

    const user: Record<string, unknown> = { deletedAt: null };
    if (bloodGroup && bloodGroup !== 'all') user.bloodGroup = bloodGroup;
    if (cityId) user.cityId = Number(cityId);
    else if (region) user.city = { regionId: Number(region) };

    const term = search.trim();
    const where = {
        user,
        ...(userRole === Role.ORGANIZATION
            ? { campaign: { organizationId: userId } }
            : {}),
        ...(term
            ? {
                  OR: [
                      {
                          user: {
                              name: {
                                  contains: term,
                                  mode: 'insensitive' as const,
                              },
                          },
                      },
                      {
                          user: {
                              email: {
                                  contains: term,
                                  mode: 'insensitive' as const,
                              },
                          },
                      },
                      {
                          campaign: {
                              name: {
                                  contains: term,
                                  mode: 'insensitive' as const,
                              },
                          },
                      },
                  ],
              }
            : {}),
    };

    const [participants, totalCount] = await Promise.all([
        prisma.campaignParticipant.findMany({
            where: where as any,
            skip: (page - 1) * pageSize,
            take: pageSize,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                createdAt: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        bloodGroup: true,
                        city: {
                            select: { id: true, name: true, regionId: true },
                        },
                    },
                },
                campaign: {
                    select: {
                        id: true,
                        name: true,
                        location: true,
                        startTime: true,
                        organization: { select: { name: true } },
                    },
                },
            },
        }),
        prisma.campaignParticipant.count({ where: where as any }),
    ]);

    return { participants, totalCount };
}
