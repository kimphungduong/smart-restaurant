import { BaseResponseSchema, PaginatedResponseSchema } from '@/api/common';
import { CreateUserDtoSchema, UpdateUserDtoSchema, UsersMetricsSchema } from '@/api/dtos';
import { User } from '@/api/entities';
import {
  createDeleteMutationHook,
  createGetQueryHook,
  createPostMutationHook,
  createPutMutationHook,
} from '@/api/helpers';

const QUERY_KEY = 'users';
const BASE_ENDPOINT = 'account/user';

export const useGetUsers = createGetQueryHook({
  endpoint: BASE_ENDPOINT,
  responseSchema: PaginatedResponseSchema(User),
  rQueryParams: { queryKey: [QUERY_KEY] },
});

export const useGetUser = createGetQueryHook({
  endpoint: `${BASE_ENDPOINT}/:id`,
  responseSchema: BaseResponseSchema(User),
  rQueryParams: { queryKey: [QUERY_KEY] },
});

export const useCreateUser = createPostMutationHook({
  endpoint: BASE_ENDPOINT,
  bodySchema: CreateUserDtoSchema,
  responseSchema: BaseResponseSchema(User),
  rMutationParams: {
    onSuccess: (_data, _variables, _context, queryClient) => {
      // Invalidate and refetch users list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  },
});

// Placeholder update user hook - will need backend API endpoint
export const useUpdateUser = createPutMutationHook({
  endpoint: `${BASE_ENDPOINT}/:id`,
  bodySchema: UpdateUserDtoSchema,
  responseSchema: BaseResponseSchema(User),
  rMutationParams: {
    onSuccess: (_data, _variables, _context, queryClient) => {
      // Invalidate and refetch users list and individual user
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  },
});

export const useDeleteUser = createDeleteMutationHook({
  endpoint: `${BASE_ENDPOINT}/:id`,
  rMutationParams: {
    onSuccess: (_data, _variables, _context, queryClient) => {
      // Invalidate and refetch users list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  },
});

// Hook to fetch users metrics
export const useGetUsersMetrics = createGetQueryHook({
  endpoint: `${BASE_ENDPOINT}/metrics`,
  responseSchema: BaseResponseSchema(UsersMetricsSchema),
  rQueryParams: { queryKey: ['users-metrics'] },
});
