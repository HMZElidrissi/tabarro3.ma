import { prisma } from '@/lib/prisma';
import { getUser } from '@/auth/session';
import { Role } from '@/types/enums';

export type AccountKind = 'organizations' | 'admins';

export const ROLE_OF: Record<AccountKind, Role> = {
    organizations: Role.ORGANIZATION,
    admins: Role.ADMIN,
};

async function requireAdmin() {
    const user = await getUser();
    if (!user || user.role !== Role.ADMIN) throw new Error('Not authorized');
    return user;
}

interface ListParams {
    kind: AccountKind;
    page: number;
    pageSize: number;
    search?: string;
    region?: string;
    cityId?: string;
}

/** One kind of staff account (organizations or admins), filtered and paginated. */
export async function listAccounts({
    kind,
    page,
    pageSize,
    search = '',
    region,
    cityId,
}: ListParams) {
    await requireAdmin();

    const term = search.trim();
    const where: Record<string, unknown> = {
        deletedAt: null,
        role: ROLE_OF[kind],
        ...(term
            ? {
                  OR: [
                      { name: { contains: term, mode: 'insensitive' } },
                      { email: { contains: term, mode: 'insensitive' } },
                  ],
              }
            : {}),
    };
    if (cityId) where.cityId = Number(cityId);
    else if (region) where.city = { regionId: Number(region) };

    const [accounts, totalCount] = await Promise.all([
        prisma.user.findMany({
            where: where as any,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                city: {
                    select: {
                        id: true,
                        name: true,
                        region: { select: { id: true, name: true } },
                    },
                },
            },
            skip: (Math.max(1, page) - 1) * pageSize,
            take: pageSize,
            orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count({ where: where as any }),
    ]);

    return { accounts, totalCount };
}

/** Invitations still waiting for an answer, for every role. */
export async function listPendingInvitations() {
    await requireAdmin();

    return prisma.invitation.findMany({
        where: { status: 'pending', expiresAt: { gt: new Date() } },
        select: {
            id: true,
            email: true,
            role: true,
            invitedAt: true,
            expiresAt: true,
            inviter: { select: { name: true, email: true } },
        },
        orderBy: { invitedAt: 'desc' },
    });
}

/** The three numbers shown on the tabs. */
export async function countAccounts() {
    await requireAdmin();

    const [organizations, admins, pending] = await Promise.all([
        prisma.user.count({
            where: { deletedAt: null, role: ROLE_OF.organizations },
        }),
        prisma.user.count({
            where: { deletedAt: null, role: ROLE_OF.admins },
        }),
        prisma.invitation.count({
            where: { status: 'pending', expiresAt: { gt: new Date() } },
        }),
    ]);
    return { organizations, admins, pending };
}
