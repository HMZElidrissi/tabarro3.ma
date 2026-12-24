'use server';

import { randomBytes } from 'crypto';
import { prisma } from '@/lib/prisma';
import { emailSchema } from '@/lib/email';
import {
    findUserByEmail,
    isDuplicateEmailError,
    revokeEmailTokens,
} from '@/lib/users';
import { validatedActionWithUser } from '@/auth/middleware';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { BloodGroup, Role } from '@/types/enums';
import { getUser, hashPassword } from '@/auth/session';
import { isValidMoroccanPhone, normalizeMoroccanPhone } from '@/lib/utils';

const ParticipantSchema = z.object({
    name: z.string().min(1),
    email: emailSchema,
    phone: z
        .string()
        .optional()
        .nullable()
        .refine(phone => !phone || isValidMoroccanPhone(phone), {
            message: 'Invalid Moroccan phone number',
        }),
    bloodGroup: z
        .enum([
            'A_POSITIVE',
            'A_NEGATIVE',
            'B_POSITIVE',
            'B_NEGATIVE',
            'O_POSITIVE',
            'O_NEGATIVE',
            'AB_POSITIVE',
            'AB_NEGATIVE',
            'UNKNOWN',
        ])
        .optional()
        .nullable(),
    cityId: z.coerce.number().optional().nullable(),
    notificationLanguage: z.enum(['ar', 'fr', 'en']).optional(),
});

interface GetParticipantsParams {
    page: number;
    pageSize: number;
    search?: string;
    bloodGroup?: BloodGroup | 'all';
    region?: string;
    cityId?: string;
}

export async function getParticipants({
    page,
    pageSize,
    search = '',
    bloodGroup,
    region,
    cityId,
}: GetParticipantsParams) {
    // Personal data: admins only, whatever the caller passes.
    const caller = await getUser();
    if (!caller || caller.role !== Role.ADMIN)
        throw new Error('Not authorized');

    const where: any = {
        role: Role.PARTICIPANT,
        deletedAt: null, // Exclude soft-deleted users
        OR: search
            ? [
                  { name: { contains: search, mode: 'insensitive' as const } },
                  { email: { contains: search, mode: 'insensitive' as const } },
                  {
                      city: {
                          name: {
                              contains: search,
                              mode: 'insensitive' as const,
                          },
                      },
                  },
              ]
            : undefined,
        bloodGroup: bloodGroup && bloodGroup !== 'all' ? bloodGroup : undefined,
    };
    if (cityId) {
        where.cityId = Number(cityId);
    } else if (region) {
        where.city = { ...where.city, regionId: Number(region) };
    }

    const [participants, totalCount] = await Promise.all([
        prisma.user.findMany({
            where,
            skip: (page - 1) * pageSize,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                bloodGroup: true,
                notificationLanguage: true,
                city: { select: { id: true, name: true } },
                createdAt: true,
                updatedAt: true,
                emailVerifiedAt: true,
            },
            take: pageSize,
            orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count({ where }),
    ]);

    return { participants, totalCount };
}

export const getParticipant = async (id: string) => {
    const caller = await getUser();
    if (!caller || caller.role !== Role.ADMIN)
        throw new Error('Not authorized');

    const participant = prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            bloodGroup: true,
            notificationLanguage: true,
            city: { select: { id: true, name: true, regionId: true } },
            cityId: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    if (!participant) {
        return null;
    }

    return participant;
};

export const createParticipant = validatedActionWithUser(
    ParticipantSchema,
    async (data, _, user) => {
        if (user.role !== 'ADMIN') {
            return { error: 'Not authorized' };
        }

        const existingUser = await findUserByEmail(data.email);

        if (existingUser) {
            return { error: 'Participant with this email already exists' };
        }

        try {
            await prisma.user.create({
                data: {
                    ...data,
                    phone: data.phone
                        ? normalizeMoroccanPhone(data.phone)
                        : data.phone,
                    role: 'PARTICIPANT',
                    // Random and never shown: the participant sets their own
                    // with "forgot password".
                    passwordHash: await hashPassword(
                        randomBytes(32).toString('hex'),
                    ),
                },
            });
            revalidatePath('/dashboard/participants');
            return { success: 'Participant created successfully' };
        } catch (error) {
            if (isDuplicateEmailError(error)) {
                return { error: 'Participant with this email already exists' };
            }
            return {
                error:
                    error instanceof Error
                        ? error.message
                        : 'Failed to create participant',
            };
        }
    },
);

export const updateParticipant = validatedActionWithUser(
    ParticipantSchema.extend({ id: z.string() }),
    async (data, _, user) => {
        if (user.role !== 'ADMIN') {
            return { error: 'Not authorized' };
        }

        try {
            const { id, ...updateData } = data;
            const current = await prisma.user.findUnique({
                where: { id },
                select: { email: true },
            });
            if (!current) return { error: 'Participant not found' };

            const emailChanged =
                current.email.toLowerCase() !== updateData.email;
            if (emailChanged) {
                const owner = await findUserByEmail(updateData.email);
                if (owner) {
                    return {
                        error: 'Participant with this email already exists',
                    };
                }
            }

            await prisma.$transaction([
                prisma.user.update({
                    where: { id },
                    data: {
                        ...updateData,
                        // Unchanged addresses keep their stored casing.
                        email: emailChanged ? updateData.email : current.email,
                        ...(emailChanged && { emailVerifiedAt: null }),
                        phone: updateData.phone
                            ? normalizeMoroccanPhone(updateData.phone)
                            : updateData.phone,
                    },
                }),
                ...(emailChanged ? revokeEmailTokens(id) : []),
            ]);
            revalidatePath('/dashboard/participants');
            return { success: 'Participant updated successfully' };
        } catch (error) {
            if (isDuplicateEmailError(error)) {
                return { error: 'Participant with this email already exists' };
            }
            return {
                error:
                    error instanceof Error
                        ? error.message
                        : 'Failed to update participant',
            };
        }
    },
);

export const deleteParticipant = validatedActionWithUser(
    z.object({ id: z.string() }),
    async (data, _, user) => {
        if (user.role !== 'ADMIN') {
            return { error: 'Not authorized' };
        }

        try {
            const targetUser = await prisma.user.findUnique({
                where: { id: data.id },
                select: { email: true },
            });

            if (!targetUser) {
                return { error: 'Participant not found' };
            }

            // Soft delete — consistent with self-delete and org removal
            await prisma.user.update({
                where: { id: data.id },
                data: {
                    deletedAt: new Date(),
                    email: `${targetUser.email}-${data.id}-deleted`, // Ensure email uniqueness
                    emailVerifiedAt: null, // Clear verification state on deletion
                },
            });
            revalidatePath('/dashboard/participants');
            return { success: 'Participant deleted successfully' };
        } catch (error) {
            return {
                error: 'Failed to delete participant',
            };
        }
    },
);

/**
 * Admin override: mark a participant's email as verified without the email
 * round trip, e.g. when a donor cannot receive the verification message.
 */
export const verifyParticipantEmail = validatedActionWithUser(
    z.object({ id: z.string().uuid() }),
    async (data, _, user) => {
        if (user.role !== Role.ADMIN) {
            return { error: 'Not authorized' };
        }

        const participant = await prisma.user.findFirst({
            where: { id: data.id, role: Role.PARTICIPANT, deletedAt: null },
            select: { emailVerifiedAt: true },
        });

        if (!participant) {
            return { error: 'Participant not found' };
        }
        if (participant.emailVerifiedAt) {
            return { error: 'This email is already verified' };
        }

        try {
            await prisma.$transaction([
                prisma.user.update({
                    where: { id: data.id },
                    data: { emailVerifiedAt: new Date() },
                }),
                // Links already sent are no longer needed.
                prisma.emailVerification.updateMany({
                    where: { userId: data.id, used: false },
                    data: { used: true },
                }),
            ]);

            revalidatePath('/dashboard/participants');
            return { success: 'Email marked as verified' };
        } catch {
            return { error: 'Failed to verify email' };
        }
    },
);
