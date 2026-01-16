import { z } from 'zod';
import { BaseResponseSchema } from '../common';

// Payment Method and Status Enums
export const PaymentMethodSchema = z.enum(['CASH', 'MOMO', 'BANK_TRANSFER']);
export const PaymentStatusSchema = z.enum(['PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'EXPIRED']);

export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

// Payment Result Schema
export const PaymentResultSchema = z.object({
  success: z.boolean(),
  status: PaymentStatusSchema,
  transactionId: z.string().optional(),
  message: z.string().optional(),
  paymentUrl: z.string().optional(),
  qrCode: z.string().optional(),
  expiresAt: z.string().optional(),
  metadata: z.record(z.any()).optional(),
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
export const InitiatePaymentResponseSchema = BaseResponseSchema(PaymentResultSchema);
export const VerifyPaymentResponseSchema = BaseResponseSchema(PaymentVerificationSchema);
export const ConfirmCashPaymentResponseSchema = BaseResponseSchema(PaymentVerificationSchema);

// Get available payment methods response
export const PaymentMethodsResponseSchema = BaseResponseSchema(
  z.object({
    methods: z.array(PaymentMethodSchema),
  })
);

// Momo Callback Data Schema
export const MomoCallbackDataSchema = z.object({
  partnerCode: z.string(),
  orderId: z.string(),
  requestId: z.string(),
  amount: z.number(),
  orderInfo: z.string(),
  orderType: z.string(),
  transId: z.string(),
  resultCode: z.number(),
  message: z.string(),
  payType: z.string(),
  responseTime: z.number(),
  extraData: z.string(),
  signature: z.string(),
});
