import { createHmac } from 'crypto';

/** Stable keyed hash so we can rate-limit on IP/email without storing them. */
export function hashIdentifier(value: string): string {
    const secret = process.env.AUTH_SECRET;
    if (!secret) throw new Error('AUTH_SECRET is not configured');
    return createHmac('sha256', secret)
        .update(value.trim().toLowerCase())
        .digest('hex');
}

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// Moroccan numbers (0612345678, +212 6 12 34 56 78, 00212...) and generic
// runs of 9+ digits with common separators.
const PHONE_RE = /(?:\+|00)?\d(?:[\s.\-()]?\d){8,}/g;

/** Free-text descriptions often contain a phone number or email: mask them. */
export function maskContactsInText(text: string | null | undefined) {
    if (!text) return null;
    return text.replace(EMAIL_RE, '•••').replace(PHONE_RE, '•••');
}

/**
 * Client IP behind Cloud Run / Google's front end. The left-most
 * X-Forwarded-For entry is client-controlled and spoofable, so we count from
 * the right. TRUSTED_PROXY_HOPS = number of proxies that append to the header.
 */
export function getTrustedClientIp(headers: Headers): string {
    const direct = headers.get('cf-connecting-ip') ?? headers.get('x-real-ip');
    if (direct) return direct.trim();

    const xff = headers.get('x-forwarded-for');
    if (xff) {
        const parts = xff
            .split(',')
            .map(p => p.trim())
            .filter(Boolean);
        const hops = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS) || 1);
        return parts[Math.max(0, parts.length - hops)] ?? 'unknown';
    }
    return 'unknown';
}
