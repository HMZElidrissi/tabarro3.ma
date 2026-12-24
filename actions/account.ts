'use server';

import { z } from 'zod';
import { validatedActionWithUser } from '@/auth/middleware';
import { getClientInfo } from '@/lib/ip';
import { logActivity } from '@/lib/utils';
import { ActivityType } from '@/types/enums';
import { prisma } from '@/lib/prisma';
import { emailSchema } from '@/lib/email';
import {
    findUserByEmail,
    isDuplicateEmailError,
    revokeEmailTokens,
} from '@/lib/users';
import { sendVerificationEmail } from '@/lib/mail';
import { nanoid } from 'nanoid';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

// No payload needed — confirmation is handled client-side (typed word check)
const deleteAccountSchema = z.object({});

const NOTIFICATION_LANGUAGES = ['fr', 'en', 'ar'] as const;

const updateAccountSchema = z.object({
    name: z.string().min(1, 'Name is required').max(100),
    email: emailSchema,
    notificationLanguage: z.enum(NOTIFICATION_LANGUAGES).optional(),
});

export const deleteAccount = validatedActionWithUser(
    deleteAccountSchema,
    async (_data, __, user) => {
        const clientInfo = await getClientInfo();
        const ipAddress = clientInfo?.basic?.ip || 'Unknown';

        await logActivity(user.id, ActivityType.DELETE_ACCOUNT, ipAddress);

        // Soft delete
        await prisma.user.update({
            where: { id: user.id },
            data: {
                deletedAt: new Date(),
                email: `${user.email}-${user.id}-deleted`, // Ensure email uniqueness
                emailVerifiedAt: null, // Clear verification state on deletion
            },
        });

        (await cookies()).delete('session');
        redirect('/sign-in');
    },
);

export const updateAccount = validatedActionWithUser(
    updateAccountSchema,
    async (data, _, user) => {
        const { name, email, notificationLanguage } = data;
        const ipAddress = (await getClientInfo()).basic.ip;

        const emailChanged = user.email.toLowerCase() !== email;
        const taken = {
            error: 'This email is already used by another account',
        };
        if (emailChanged && (await findUserByEmail(email))) return taken;

        const updateData: {
            name: string;
            email?: string;
            emailVerifiedAt?: null;
            notificationLanguage?: string;
        } = {
            name,
        };
        if (emailChanged) {
            updateData.email = email;
            updateData.emailVerifiedAt = null;
        }
        if (notificationLanguage != null) {
            updateData.notificationLanguage = notificationLanguage;
        }

        const token = nanoid(32);
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);

        try {
            await prisma.$transaction([
                prisma.user.update({
                    where: { id: user.id },
                    data: updateData,
                }),
                ...(emailChanged
                    ? [
                          ...revokeEmailTokens(user.id),
                          prisma.emailVerification.create({
                              data: { userId: user.id, token, expiresAt },
                          }),
                      ]
                    : []),
            ]);
        } catch (error) {
            if (isDuplicateEmailError(error)) return taken;
            throw error;
        }

        await logActivity(user.id, ActivityType.UPDATE_ACCOUNT, ipAddress);

        if (emailChanged) {
            try {
                await sendVerificationEmail(
                    email,
                    token,
                    notificationLanguage ?? user.notificationLanguage,
                );
            } catch (error) {
                console.error('Error sending verification email:', error);
                return {
                    error: 'Email changed, but the verification message could not be sent. You can request a new one when you next sign in.',
                };
            }
            return {
                success:
                    'Account updated. Check your new inbox to verify the address before your next sign-in.',
            };
        }

        return {
            success:
                'Account updated successfully, changes will reflect when you refresh the page.',
        };
    },
);
