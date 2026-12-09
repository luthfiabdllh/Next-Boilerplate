import * as z from 'zod';

// ─── Schemas ────────────────────────────────────────────────────────────────

/**
 * Login request schema.
 * NOTE: Zod v4 uses z.email() as a top-level validator (not .string().email()).
 */
export const loginSchema = z.object({
  email: z.email({ error: 'Please enter a valid email address.' }),
  password: z
    .string()
    .min(8, { error: 'Password must be at least 8 characters.' })
    .max(128, { error: 'Password is too long.' }),
});

export const loginSchemaId = z.object({
  email: z.email({ error: 'Masukkan alamat email yang valid.' }),
  password: z
    .string()
    .min(8, { error: 'Kata sandi minimal 8 karakter.' })
    .max(128, { error: 'Kata sandi terlalu panjang.' }),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, { error: 'Full name is required.' }),
    email: z.email({ error: 'Please enter a valid email address.' }),
    password: z
      .string()
      .min(8, { error: 'Password must be at least 8 characters.' })
      .max(128, { error: 'Password is too long.' }),
    confirmPassword: z.string().min(8, { error: 'Please confirm your password.' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const registerSchemaId = z
  .object({
    name: z.string().min(2, { error: 'Nama lengkap wajib diisi.' }),
    email: z.email({ error: 'Masukkan alamat email yang valid.' }),
    password: z
      .string()
      .min(8, { error: 'Kata sandi minimal 8 karakter.' })
      .max(128, { error: 'Kata sandi terlalu panjang.' }),
    confirmPassword: z.string().min(8, { error: 'Konfirmasi kata sandi Anda.' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi kata sandi tidak cocok.',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.email({ error: 'Please enter a valid email address.' }),
});

export const forgotPasswordSchemaId = z.object({
  email: z.email({ error: 'Masukkan alamat email yang valid.' }),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, { error: 'Name must be at least 2 characters.' }).max(100),
  /** Optimistic locking: the `version` of the profile being edited. */
  version: z.number().int().positive(),
});

const newPassword = z
  .string()
  .min(8, { error: 'Password must be at least 8 characters.' })
  .max(128, { error: 'Password is too long.' });

/** Reset or first-time setup, from an emailed link. */
export const resetPasswordSchema = z
  .object({
    token: z.string().min(16, { error: 'This link is invalid.' }),
    password: newPassword,
    confirmPassword: z.string().min(1, { error: 'Please confirm your password.' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const acceptInvitationSchema = z
  .object({
    token: z.string().min(16, { error: 'This invitation link is invalid.' }),
    name: z.string().trim().min(2, { error: 'Full name is required.' }).max(100),
    password: newPassword,
    confirmPassword: z.string().min(1, { error: 'Please confirm your password.' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const emailOnlySchema = z.object({
  email: z.email({ error: 'Please enter a valid email address.' }),
});

export const tokenOnlySchema = z.object({ token: z.string().min(16) });

// ─── Two-factor authentication ──────────────────────────────────────────────

export const totpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, { error: 'Enter the 6-digit code from your authenticator app.' });

/** Second sign-in step: a TOTP code OR a recovery code. */
export const verifyMfaSchema = z
  .object({
    code: totpCodeSchema.optional(),
    recoveryCode: z.string().trim().min(8).max(30).optional(),
    rememberDevice: z.boolean().default(false),
  })
  .refine((data) => !!data.code !== !!data.recoveryCode, {
    message: 'Enter a code or a recovery code.',
    path: ['code'],
  });

export const mfaCodeSchema = z.object({ code: totpCodeSchema });

export const disableMfaSchema = z.object({
  password: z.string().max(128).optional(),
  code: totpCodeSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { error: 'Current password is required.' }),
    newPassword: z
      .string()
      .min(8, { error: 'New password must be at least 8 characters.' })
      .max(128, { error: 'Password is too long.' }),
    confirmPassword: z.string().min(8, { error: 'Please confirm your new password.' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  });

export const userSchema = z.object({
  id: z.string(),
  email: z.email(),
  name: z.string().min(1),
  role: z.enum(['admin', 'user', 'moderator']).default('user'),
  status: z.enum(['active', 'inactive']).optional(),
  /** Optimistic-locking version (send it back with updates). */
  version: z.number().int().optional(),
  createdAt: z.iso.datetime().optional(),
  updatedAt: z.iso.datetime().optional(),
});

// ─── TypeScript Types ────────────────────────────────────────────────────────

export type LoginDTO = z.infer<typeof loginSchema>;
export type RegisterDTO = z.infer<typeof registerSchema>;
export type ForgotPasswordDTO = z.infer<typeof forgotPasswordSchema>;
export type UpdateProfileDTO = z.infer<typeof updateProfileSchema>;
export type ChangePasswordDTO = z.infer<typeof changePasswordSchema>;
export type ResetPasswordDTO = z.infer<typeof resetPasswordSchema>;
export type AcceptInvitationDTO = z.infer<typeof acceptInvitationSchema>;
export type VerifyMfaDTO = z.input<typeof verifyMfaSchema>;
export type MfaCodeDTO = z.infer<typeof mfaCodeSchema>;
export type DisableMfaDTO = z.infer<typeof disableMfaSchema>;

/** A sign-in step as returned by the BFF (tokens stay in httpOnly cookies). */
export type SignInStep =
  { status: 'authenticated'; user: User } | { status: 'mfa_required' | 'mfa_setup_required' };
export type User = z.infer<typeof userSchema>;
