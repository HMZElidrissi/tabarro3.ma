'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getUser } from '@/auth/session';
import { getResolvedLocale } from '@/i18n/i18n-config';
import { getLocale } from '@/i18n/get-dictionary';
import { getBloodGroupLabel } from '@/config/blood-group';
import { BloodGroup } from '@/types/enums';
import { hashIdentifier, getTrustedClientIp } from '@/lib/privacy';
import { sendContactRevealEmail } from '@/lib/mail';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// Counter-measures against scraping. All counters live in the database so they
// hold across Cloud Run instances (an in-memory limiter would not).
const LIMITS = {
    ipPerHour: 5,
    ipPerDay: 15,
    emailPerDay: 3,
    userPerDay: 30,
    // Circuit breaker: total contacts released per day, whoever asks.
    globalPerDay: 400,
};

export type RevealResult =
    | { status: 'revealed'; name: string | null; phone: string }
    | { status: 'emailed' }
    | {
          status: 'error';
          reason:
              | 'invalid'
              | 'unavailable'
              | 'closed'
              | 'rate_limited'
              | 'already_sent'
              | 'failed';
      };

const InputSchema = z.object({
    requestId: z.number().int().positive(),
    email: z.string().trim().toLowerCase().email().max(255).optional(),
    // Honeypot: real users never fill this.
    website: z.string().optional(),
});

const since = (ms: number) => new Date(Date.now() - ms);

export async function revealRequestContact(
    input: z.input<typeof InputSchema>,
): Promise<RevealResult> {
    const parsed = InputSchema.safeParse(input);
    if (!parsed.success) return { status: 'error', reason: 'invalid' };
    const { requestId, email, website } = parsed.data;

    // Bots get the same answer as a throttled client, and cost us nothing.
    if (website) return { status: 'error', reason: 'rate_limited' };

    const [user, headerList] = await Promise.all([getUser(), headers()]);
    const ipHash = hashIdentifier(getTrustedClientIp(headerList));

    if (!user && !email) return { status: 'error', reason: 'invalid' };

    const request = await prisma.bloodRequest.findUnique({
        where: { id: requestId },
        select: {
            id: true,
            bloodGroup: true,
            location: true,
            phone: true,
            status: true,
            city: { select: { name: true } },
            user: { select: { name: true, deletedAt: true } },
        },
    });

    if (!request || request.user?.deletedAt || !request.phone) {
        return { status: 'error', reason: 'unavailable' };
    }
    if (request.status.toLowerCase() !== 'active') {
        return { status: 'error', reason: 'closed' };
    }

    // ── Rate limits ──────────────────────────────────────────────────────────
    const channel = user ? 'inline' : 'email';
    const emailHash = !user && email ? hashIdentifier(email) : null;

    const [duplicate, ipHour, ipDay, emailDay, userDay, globalDay] =
        await Promise.all([
            prisma.contactReveal.count({
                where: {
                    requestId,
                    createdAt: { gte: since(DAY) },
                    OR: [
                        { ipHash },
                        ...(emailHash ? [{ emailHash }] : []),
                        ...(user ? [{ userId: user.id }] : []),
                    ],
                },
            }),
            prisma.contactReveal.count({
                where: { ipHash, createdAt: { gte: since(HOUR) } },
            }),
            prisma.contactReveal.count({
                where: { ipHash, createdAt: { gte: since(DAY) } },
            }),
            emailHash
                ? prisma.contactReveal.count({
                      where: { emailHash, createdAt: { gte: since(DAY) } },
                  })
                : 0,
            user
                ? prisma.contactReveal.count({
                      where: {
                          userId: user.id,
                          createdAt: { gte: since(DAY) },
                      },
                  })
                : 0,
            prisma.contactReveal.count({
                where: { createdAt: { gte: since(DAY) } },
            }),
        ]);

    // Asking twice for the same request: don't re-send (email bombing) and
    // don't count it again. Signed-in users can just see it again inline.
    if (duplicate > 0 && channel === 'email') {
        return { status: 'error', reason: 'already_sent' };
    }
    if (
        ipHour >= LIMITS.ipPerHour ||
        ipDay >= LIMITS.ipPerDay ||
        emailDay >= LIMITS.emailPerDay ||
        userDay >= LIMITS.userPerDay ||
        globalDay >= LIMITS.globalPerDay
    ) {
        return { status: 'error', reason: 'rate_limited' };
    }

    // Record first so concurrent requests see it; roll back if delivery fails.
    const log = await prisma.contactReveal.create({
        data: {
            requestId,
            ipHash,
            emailHash,
            userId: user?.id ?? null,
            channel,
        },
        select: { id: true },
    });

    if (user) {
        return {
            status: 'revealed',
            name: request.user?.name ?? null,
            phone: request.phone,
        };
    }

    try {
        const locale = getResolvedLocale(await getLocale());
        await sendContactRevealEmail(email!, locale, {
            bloodGroup: getBloodGroupLabel(
                request.bloodGroup as BloodGroup,
                null,
                'request',
            ),
            city: request.city.name,
            location: request.location,
            name: request.user?.name ?? null,
            phone: request.phone,
        });
        return { status: 'emailed' };
    } catch (error) {
        console.error('Contact reveal email failed:', error);
        await prisma.contactReveal.delete({ where: { id: log.id } });
        return { status: 'error', reason: 'failed' };
    }
}
