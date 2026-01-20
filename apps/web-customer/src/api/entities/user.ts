import { z } from 'zod';

// User role enum to match backend
export const UserRoleSchema = z.enum(['SUPER_ADMIN', 'ADMIN', 'BASIC', 'ANONYMOUS', 'SYSTEM']);

// User status enum matching backend
export const UserStatusSchema = z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING']);

// User preferences schema
export const UserPreferencesSchema = z.object({
  dietary: z.string().optional(),
  allergies: z.array(z.string()).optional(),
  spicyLevel: z.number().min(1).max(5).optional(),
  notes: z.string().optional(),
});

// User entity schema matching the backend API
export const UserSchema = z.object({
  id: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  deletedAt: z.string().datetime().nullable(),
  username: z.string(),
  email: z.string().email(),
  fullName: z.string(),
  phone: z.string().nullable().optional(),
  avatar: z.string().nullable().optional(),
  role: UserRoleSchema,
  status: UserStatusSchema,
  preferences: UserPreferencesSchema.nullable().optional(),
  password: z.string().optional().nullable(), // Included only in certain responses
});

export const PublicUserSchema = UserSchema.pick({
  id: true,
  username: true,
  email: true,
  fullName: true,
  phone: true,
  role: true,
  status: true,
});

// Type exports
export type User = z.infer<typeof UserSchema>;
export type UserRole = z.infer<typeof UserRoleSchema>;
export type UserStatus = z.infer<typeof UserStatusSchema>;
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

// Backwards compatibility - export User as default export
export { UserSchema as User };
