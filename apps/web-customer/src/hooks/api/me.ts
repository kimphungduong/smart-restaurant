import { z } from 'zod';

import { BaseResponseSchema } from '@/api/common';
import { UserPreferencesSchema } from '@/api/entities/user';
import { createPutMutationHook } from '@/api/helpers';

// Update me DTO schema - matches backend UpdateMeDto
export const UpdateMeDtoSchema = z.object({
  email: z.string().email().optional(),
  fullName: z.string().min(1).optional(),
  preferences: UserPreferencesSchema.optional(),
});

export type UpdateMeDto = z.infer<typeof UpdateMeDtoSchema>;

// Response schema for update me - more lenient to handle backend response
const UpdateMeResponseSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().email(),
  fullName: z.string(),
  role: z.string(),
  status: z.string(),
  preferences: UserPreferencesSchema.nullable().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  deletedAt: z.string().nullable().optional(),
}).passthrough(); // Allow extra fields

// Hook for updating current user profile
export const useUpdateMe = createPutMutationHook({
  endpoint: 'me',
  bodySchema: UpdateMeDtoSchema,
  responseSchema: BaseResponseSchema(UpdateMeResponseSchema),
  rMutationParams: {
    onSuccess: (_data, _variables, _context, queryClient) => {
      // Invalidate user-related queries
      queryClient.invalidateQueries({ queryKey: ['me'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  },
});
