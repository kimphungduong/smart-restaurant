import { Injectable } from '@nestjs/common';

import {
  PaymentMethod,
  PaymentRequest,
  PaymentResult,
  PaymentStatus,
  PaymentVerification,
} from '../interfaces';
import { BasePaymentStrategy } from './base.strategy';

/**
 * Cash payment strategy
 * Handles direct cash payments at the restaurant
 */
@Injectable()
export class CashPaymentStrategy extends BasePaymentStrategy {
  readonly method = PaymentMethod.CASH;

  constructor() {
    super('CashPaymentStrategy');
  }

  async initiatePayment(request: PaymentRequest): Promise<PaymentResult> {
    try {
      this.validatePaymentRequest(request);

      // Generate transaction ID for cash payment
      const transactionId = this.generateTransactionId('CASH');

      this.logPaymentActivity('Initiate Cash Payment', {
        orderId: request.orderId,
        amount: request.amount,
        transactionId,
      });

      // TODO: Implement actual cash payment logic
      // - Record payment in database
      // - Update order status
      // - Generate receipt

      return this.createPendingResult(
        transactionId,
        'Cash payment initiated, awaiting confirmation',
      );
    } catch (error) {
      return this.handlePaymentError(error, 'initiation');
    }
  }

  async verifyPayment(transactionId: string): Promise<PaymentVerification> {
    try {
      this.logPaymentActivity('Verify Cash Payment', { transactionId });

      // TODO: Implement verification logic
      // - Check payment record in database
      // - Verify staff confirmation

      return {
        transactionId,
        status: PaymentStatus.SUCCESS,
        verifiedAt: new Date(),
        metadata: {
          method: PaymentMethod.CASH,
        },
      };
    } catch (error) {
      return this.handlePaymentError(error, 'verification');
    }
  }

  async handleCallback(_data: any): Promise<PaymentVerification> {
    // Cash payment doesn't have callbacks
    throw new Error('Cash payment does not support callbacks');
  }

  async cancelPayment(transactionId: string): Promise<PaymentResult> {
    try {
      this.logPaymentActivity('Cancel Cash Payment', { transactionId });

      // TODO: Implement cancellation logic
      // - Update payment record
      // - Update order status
      // - Generate refund receipt if needed

      return this.createSuccessResult(transactionId, 'Cash payment cancelled successfully');
    } catch (error) {
      return this.handlePaymentError(error, 'cancellation');
    }
  }
}
