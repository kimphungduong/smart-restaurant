import { z } from 'zod';
import { BaseResponseSchema } from './common';
import { createGetQueryHook, createPostMutationHook } from './helpers';

// Payment Method and Status Enums
export const PaymentMethodSchema = z.enum(['CASH', 'MOMO', 'BANK_TRANSFER']);
export const PaymentStatusSchema = z.enum(['PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'EXPIRED']);

export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

// Payment Result Schema
export const PaymentResultSchema = z.object({
  transactionId: z.string(),
  orderId: z.string(),
  amount: z.number(),
  status: PaymentStatusSchema,
  paymentUrl: z.string().optional().nullable(),
  qrCode: z.string().optional().nullable(),
  message: z.string().optional(),
});

export type PaymentResult = z.infer<typeof PaymentResultSchema>;

// Payment Verification Schema
export const PaymentVerificationSchema = z.object({
  transactionId: z.string(),
  status: PaymentStatusSchema,
  verifiedAt: z.string().optional().nullable(),
  message: z.string().optional(),
});

export type PaymentVerification = z.infer<typeof PaymentVerificationSchema>;

// Initiate Payment DTO
export const InitiatePaymentDtoSchema = z.object({
  method: PaymentMethodSchema,
  orderId: z.string(),
  amount: z.number().min(0),
  currency: z.string().optional().default('VND'),
  description: z.string().optional(),
  redirectUrl: z.string().optional(),
  customerInfo: z
    .object({
      name: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
    })
    .optional(),
  metadata: z.record(z.any()).optional(),
});

export type InitiatePaymentDto = z.infer<typeof InitiatePaymentDtoSchema>;

// API Response Schemas
const InitiatePaymentResponseSchema = BaseResponseSchema(PaymentResultSchema);
const VerifyPaymentResponseSchema = BaseResponseSchema(PaymentVerificationSchema);
const ConfirmCashPaymentResponseSchema = BaseResponseSchema(PaymentVerificationSchema);

// API Hooks
export const useInitiatePayment = createPostMutationHook<
  typeof InitiatePaymentDtoSchema,
  typeof InitiatePaymentResponseSchema
>({
  endpoint: '/payments/initiate',
  bodySchema: InitiatePaymentDtoSchema,
  responseSchema: InitiatePaymentResponseSchema,
  rMutationParams: {
    mutationKey: ['initiate-payment'],
  },
});

export const useVerifyPayment = createGetQueryHook<
  typeof VerifyPaymentResponseSchema,
  { transactionId: string }
>({
  endpoint: '/payments/:transactionId/verify',
  responseSchema: VerifyPaymentResponseSchema,
  rQueryParams: {
    queryKey: ['verify-payment'],
  },
});

export const useConfirmCashPayment = createPostMutationHook<
  z.ZodType<Record<string, never>>,
  typeof ConfirmCashPaymentResponseSchema,
  { transactionId: string }
>({
  endpoint: '/payments/:transactionId/confirm',
  bodySchema: z.object({}).strict(),
  responseSchema: ConfirmCashPaymentResponseSchema,
  rMutationParams: {
    mutationKey: ['confirm-cash-payment'],
  },
});

// Get available payment methods
const PaymentMethodsResponseSchema = BaseResponseSchema(
  z.object({
    methods: z.array(PaymentMethodSchema),
  })
);

export const useGetPaymentMethods = createGetQueryHook<typeof PaymentMethodsResponseSchema>({
  endpoint: '/payments/methods',
  responseSchema: PaymentMethodsResponseSchema,
  rQueryParams: {
    queryKey: ['payment-methods'],
  },
});
