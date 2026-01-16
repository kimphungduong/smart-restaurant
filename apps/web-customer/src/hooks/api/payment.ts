import { z } from 'zod';
import {
  ConfirmCashPaymentResponseSchema,
  InitiatePaymentDtoSchema,
  InitiatePaymentResponseSchema,
  MomoCallbackDataSchema,
  PaymentMethodsResponseSchema,
  VerifyPaymentResponseSchema,
} from '../../api/dtos/payment';
import { createGetQueryHook, createPostMutationHook } from '../../api/helpers';

// API Hooks
export const useInitiatePayment = createPostMutationHook({
  endpoint: '/payments/initiate',
  bodySchema: InitiatePaymentDtoSchema,
  responseSchema: InitiatePaymentResponseSchema,
  rMutationParams: {
    mutationKey: ['initiate-payment'],
  },
});

export const useVerifyPayment = createGetQueryHook({
  endpoint: '/payments/:transactionId/verify',
  responseSchema: VerifyPaymentResponseSchema,
  rQueryParams: {
    queryKey: ['verify-payment'],
  },
});

export const useConfirmCashPayment = createPostMutationHook({
  endpoint: '/payments/:transactionId/confirm',
  bodySchema: z.object({}).strict(),
  responseSchema: ConfirmCashPaymentResponseSchema,
  rMutationParams: {
    mutationKey: ['confirm-cash-payment'],
  },
});

export const useCallBackVerify = createPostMutationHook({
  endpoint: '/payments/callback/:method',
  bodySchema: MomoCallbackDataSchema,
  responseSchema: z.any(),
  rMutationParams: {
    mutationKey: ['callback-verify'],
  },
});

export const useGetPaymentMethods = createGetQueryHook({
  endpoint: '/payments/methods',
  responseSchema: PaymentMethodsResponseSchema,
  rQueryParams: {
    queryKey: ['payment-methods'],
  },
});
