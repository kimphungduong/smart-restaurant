import { z } from 'zod';
import { UserRoleSchema, UserStatusSchema } from '../entities';

// Create user DTO matching the backend API
export const CreateUserDtoSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  email: z.string().email('Invalid email address'),
  fullName: z.string().min(1, 'Full name is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: UserRoleSchema.default('BASIC'),
  status: UserStatusSchema.default('ACTIVE'),
});

export type CreateUserDto = z.infer<typeof CreateUserDtoSchema>;

// Update user DTO - only allow editing fullName and role
export const UpdateUserDtoSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  role: UserRoleSchema,
  status: UserStatusSchema,
});

export type UpdateUserDto = z.infer<typeof UpdateUserDtoSchema>;

// User metrics schema returned by /api/account/user/metrics
// Metrics shape returned by /api/account/user/metrics
// Example: { total: 2, byStatus: { PENDING: 1, ACTIVE: 1 } }
export const UsersMetricsSchema = z.object({
  total: z.number().int().min(0),
  byStatus: z.record(UserStatusSchema, z.number().int().min(0)),
});

export type UsersMetrics = z.infer<typeof UsersMetricsSchema>;
