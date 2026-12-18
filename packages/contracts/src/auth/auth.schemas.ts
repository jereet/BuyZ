import { z } from 'zod';
import {
  DevicePlatformSchema,
  IsoTimestampSchema,
  UuidSchema,
} from '../common/primitives';

export const EmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('El correo electrónico no es válido.')
  .max(255);

export const PasswordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres.')
  .max(128);

export const DisplayNameSchema = z
  .string()
  .trim()
  .min(1, 'El nombre no puede estar vacío.')
  .max(100);

export const AvatarUrlSchema = z
  .string()
  .trim()
  .url('La URL del avatar no es válida.')
  .max(2048);

export const RegisterRequestSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
  displayName: DisplayNameSchema,
});
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

export const LoginRequestSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1, 'La contraseña es requerida.').max(128),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const RefreshTokenRequestSchema = z.object({
  refreshToken: z.string().min(1, 'El refresh token es requerido.'),
});
export type RefreshTokenRequest = z.infer<typeof RefreshTokenRequestSchema>;

export const UserProfileSchema = z.object({
  id: UuidSchema,
  email: EmailSchema,
  displayName: DisplayNameSchema,
  avatarUrl: z.string().nullable(),
  createdAt: IsoTimestampSchema,
  updatedAt: IsoTimestampSchema,
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

export const AuthTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});
export type AuthTokens = z.infer<typeof AuthTokensSchema>;

export const AuthResponseSchema = z.object({
  user: UserProfileSchema,
  tokens: AuthTokensSchema,
});
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export const UpdateProfileRequestSchema = z
  .object({
    displayName: DisplayNameSchema.optional(),
    avatarUrl: AvatarUrlSchema.nullable().optional(),
  })
  .refine(
    (data) => data.displayName !== undefined || data.avatarUrl !== undefined,
    { message: 'Debés enviar al menos un campo para actualizar.' },
  );
export type UpdateProfileRequest = z.infer<typeof UpdateProfileRequestSchema>;

export const RegisterPushTokenRequestSchema = z.object({
  token: z.string().trim().min(1, 'El token push es requerido.').max(512),
  platform: DevicePlatformSchema,
});
export type RegisterPushTokenRequest = z.infer<
  typeof RegisterPushTokenRequestSchema
>;

export const PushTokenResponseSchema = z.object({
  id: UuidSchema,
  token: z.string(),
  platform: DevicePlatformSchema,
  isActive: z.boolean(),
  updatedAt: IsoTimestampSchema,
});
export type PushTokenResponse = z.infer<typeof PushTokenResponseSchema>;
