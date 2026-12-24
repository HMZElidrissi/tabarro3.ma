import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

/**
 * Accounts using this address, ignoring case: older rows were saved as typed.
 * The one stored in lowercase comes first, then verified ones, then the oldest.
 */
export async function findUsersByEmail(email: string) {
    const wanted = email.trim().toLowerCase();
    const users = await prisma.user.findMany({
        where: { email: { equals: wanted, mode: 'insensitive' } },
        orderBy: [
            { emailVerifiedAt: { sort: 'desc', nulls: 'last' } },
            { createdAt: 'asc' },
        ],
    });

    // The insensitive filter is an ILIKE, where "_" matches any character.
    return users
        .filter(user => user.email.toLowerCase() === wanted)
        .sort(
            (a, b) => Number(b.email === wanted) - Number(a.email === wanted),
        );
}

export async function findUserByEmail(email: string) {
    const [user] = await findUsersByEmail(email);
    return user ?? null;
}

/** Links mailed to a previous address must not act on the new one. */
export function revokeEmailTokens(userId: string) {
    return [
        prisma.emailVerification.updateMany({
            where: { userId, used: false },
            data: { used: true },
        }),
        prisma.passwordReset.deleteMany({ where: { userId, used: false } }),
    ];
}

export function isDuplicateEmailError(error: unknown) {
    return (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002' &&
        String(error.meta?.target).includes('email')
    );
}
