import { z } from 'zod';
import { BaseResponseSchema } from '../common';

export const LoginRequestSchema = z
  .object({
    username: z.string().optional(),
    password: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.username) {
        return !!data.password;
      }
      return true;
    },
    { message: 'Password is required when username or email is provided' }
  );

export const TokenRoleSchema = z.enum(['SUPER_ADMIN', 'ADMIN', 'BASIC', 'GUEST']);

export const LoginResponseSchema = BaseResponseSchema(
  z.object({
    access_token: z.string(),
    refresh_token: z.string(),
    token_role: TokenRoleSchema,
    expires_in: z.number(),
  })
);

export const RefreshTokenRequestSchema = z.object({
  refresh_token: z.string(),
});

export const UserRoleSchema = z.enum(['SUPER_ADMIN', 'ADMIN', 'BASIC', 'ANONYMOUS', 'SYSTEM']);

export const RegisterRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(1),
  phone: z.string().optional(),
});

export const ExchangeOAuthCodeRequestSchema = z.object({
  code: z.string(),
});

export const VerifyEmailRequestSchema = z.object({
  email: z.string().email(),
  otpCode: z.string().length(6),
});

export const ResendVerificationRequestSchema = z.object({
  email: z.string().email(),
});

export const RegisterResponseSchema = BaseResponseSchema(
  z.object({
    data: z.null(),
  })
);

export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type RefreshTokenRequest = z.infer<typeof RefreshTokenRequestSchema>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;
export type TokenRole = z.infer<typeof TokenRoleSchema>;
export type UserRole = z.infer<typeof UserRoleSchema>;
export type ExchangeOAuthCodeRequest = z.infer<typeof ExchangeOAuthCodeRequestSchema>;
export type VerifyEmailRequest = z.infer<typeof VerifyEmailRequestSchema>;
export type ResendVerificationRequest = z.infer<typeof ResendVerificationRequestSchema>;
