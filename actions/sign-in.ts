'use server';

import { z } from 'zod';
import { validatedAction } from '@/auth/middleware';
import { prisma } from '@/lib/prisma';
import { emailSchema } from '@/lib/email';
import { findUsersByEmail } from '@/lib/users';
import { comparePasswords, setSession } from '@/auth/session';
import { getClientInfo } from '@/lib/ip';
import { logActivity } from '@/lib/utils';
import { ActivityType, Role } from '@/types/enums';
import { redirect } from 'next/navigation';
import { getDictionary } from '@/i18n/get-dictionary';

const signInSchema = z.object({
    email: emailSchema,
    password: z.string().min(8).max(100),
});

export const signIn = validatedAction(signInSchema, async data => {
    const { email, password } = data;
    const dict = await getDictionary();

    // Older data can hold the same address twice with different casing, so
    // the password decides which account is meant.
    let user;
    for (const candidate of await findUsersByEmail(email)) {
        if (candidate.deletedAt) continue;
        if (await comparePasswords(password, candidate.passwordHash)) {
            user = candidate;
            break;
        }
    }

    if (!user) {
        return { error: dict.signIn.invalidCredentials };
    }

    const hasVerificationFlow = await prisma.emailVerification.count({
        where: { userId: user.id },
    });

    if (hasVerificationFlow > 0 && !user.emailVerifiedAt) {
        return redirect(`/verify-email?email=${encodeURIComponent(email)}`);
    }

    const clientInfo = await getClientInfo();
    const ipAddress = clientInfo?.basic?.ip || 'Unknown';

    await Promise.all([
        setSession(user),
        logActivity(user.id, ActivityType.SIGN_IN, ipAddress),
    ]);

    if (user.role === Role.PARTICIPANT) {
        return redirect('/profile');
    }

    return redirect('/dashboard');
});
