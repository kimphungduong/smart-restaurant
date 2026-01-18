import { z } from 'zod';
import { BaseResponseSchema } from './common';
import { createGetQueryHook } from './helpers';

// Transaction schemas
export const PaymentMethodSchema = z.enum(['CASH', 'MOMO', 'BANK_TRANSFER']);
export const PaymentStatusSchema = z.enum(['PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'EXPIRED']);

export const TransactionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid().nullable().optional(),
  orderId: z.string(),
  method: PaymentMethodSchema,
  amount: z.union([z.number(), z.string()]).transform(val => Number(val)),
  currency: z.string(),
  status: PaymentStatusSchema,
  transactionId: z.string(),
  paymentUrl: z.string().nullable().optional(),
  qrCode: z.string().nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  customerInfo: z.object({
    name: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
  }).nullable().optional(),
  metadata: z.record(z.any()).nullable().optional(),
  verifiedAt: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Transaction = z.infer<typeof TransactionSchema>;
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

// Response schema matching backend API structure
const TransactionsResponseSchema = BaseResponseSchema(
  z.object({
    data: z.array(TransactionSchema),
    meta: z.object({
      total: z.number(),
      perPage: z.number(),
      currentPage: z.number(),
      lastPage: z.number(),
      firstPage: z.number(),
      firstPageUrl: z.string(),
      lastPageUrl: z.string(),
      nextPageUrl: z.string().nullable(),
      previousPageUrl: z.string().nullable(),
    }),
  })
);

// API hook
export const useGetMyTransactions = createGetQueryHook<
  typeof TransactionsResponseSchema,
  {},
  { status?: PaymentStatus; page?: number; limit?: number }
>({
  endpoint: '/payments/my-transactions',
  responseSchema: TransactionsResponseSchema,
  rQueryParams: {
    queryKey: ['my-transactions'],
  },
});

// Verification API
export const PaymentVerificationSchema = z.object({
  transactionId: z.string(),
  status: PaymentStatusSchema,
  verifiedAt: z.string().optional(),
  metadata: z.any().optional(),
});

export type PaymentVerification = z.infer<typeof PaymentVerificationSchema>;

export const verifyTransaction = async (transactionId: string): Promise<PaymentVerification> => {
  const { apiClient } = await import('@/services/api-client');
  return apiClient.verifyTransaction(transactionId);
};
