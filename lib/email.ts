import { z } from 'zod';

/** Every email coming from a form goes through this, so it is stored in one shape. */
export const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .email('Invalid email address')
    .max(255);
