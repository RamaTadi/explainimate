import { z } from 'zod';

export const USERNAME_RE = /^[a-z0-9](?:[a-z0-9._-]{1,30}[a-z0-9])$/;
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(USERNAME_RE, 'Username: 3–32 characters, letters, digits, dot, dash or underscore; must start and end with a letter or digit.');
export const passwordSchema = z
  .string()
  .min(10, 'Password must be at least 10 characters. A passphrase of 3–4 random words works well.')
  .max(256, 'Password is too long.');

export const signupSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
  acknowledgeNoReset: z.literal(true, { message: 'Please confirm you understand there is no password reset by email.' }),
});
export const loginSchema = z.object({ username: z.string().trim().toLowerCase().min(1).max(64), password: z.string().min(1).max(256) });
export const recoverSchema = z.object({ username: z.string().trim().toLowerCase().min(1).max(64), recoveryCode: z.string().min(10).max(64), newPassword: passwordSchema });
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(256), newPassword: passwordSchema });
