import { prisma } from '@/lib/prisma';
import { hashIdentifier } from '@/lib/privacy';

export const MINUTE = 60 * 1000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export interface Rule {
    /** Namespaced bucket, e.g. "quick-participate:ip". */
    bucket: string;
    /** Raw identifier (IP, email...). Hashed before it is stored. Omit for a global rule. */
    key?: string;
    limit: number;
    windowMs: number;
}

/**
 * Check every rule; if all pass, record one hit per rule and return true.
 * A request that is refused is not recorded, so a blocked client can't extend its own ban.
 * Counted in the database, so it holds across Cloud Run instances.
 */
export async function consume(rules: Rule[]): Promise<boolean> {
    const keyed = rules.map(r => ({
        ...r,
        keyHash: hashIdentifier(r.key ?? '*'),
        since: new Date(Date.now() - r.windowMs),
    }));

    const counts = await Promise.all(
        keyed.map(r =>
            prisma.rateLimitHit.count({
                where: {
                    bucket: r.bucket,
                    keyHash: r.keyHash,
                    createdAt: { gte: r.since },
                },
            }),
        ),
    );
    if (counts.some((c, i) => c >= keyed[i].limit)) return false;

    await prisma.rateLimitHit.createMany({
        data: keyed.map(r => ({ bucket: r.bucket, keyHash: r.keyHash })),
    });

    // Housekeeping: ~1% of calls prune rows older than two days.
    if (Math.random() < 0.01) {
        prisma.rateLimitHit
            .deleteMany({
                where: { createdAt: { lt: new Date(Date.now() - 2 * DAY) } },
            })
            .catch(() => {});
    }
    return true;
}
