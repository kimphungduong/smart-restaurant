import { Repository } from 'typeorm';

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { PaymentLogEntity, PaymentTransactionEntity } from '../entities';
import { PaymentActionType } from '../entities/payment-log.entity';
import {
  PaymentMethod,
  PaymentRequest,
  PaymentResult,
  PaymentStatus,
  PaymentVerification,
} from '../interfaces';
import { BasePaymentStrategy } from './base.strategy';
import { BillService } from '../../order/services/bill.service';
import { PaymentMethod as BillPaymentMethod } from '../../order/entities/bill.entity';

/**
 * Cash payment strategy
 * Handles direct cash payments at the restaurant
 */
@Injectable()
export class CashPaymentStrategy extends BasePaymentStrategy {
  readonly method = PaymentMethod.CASH;

  constructor(
    @InjectRepository(PaymentTransactionEntity)
    private readonly transactionRepo: Repository<PaymentTransactionEntity>,
    @InjectRepository(PaymentLogEntity)
    private readonly logRepo: Repository<PaymentLogEntity>,
    private readonly billService: BillService,
  ) {
    super('CashPaymentStrategy');
  }

  async initiatePayment(request: PaymentRequest): Promise<PaymentResult> {
    try {
      this.validatePaymentRequest(request);

      // --- Integration with Bill Service ---
      // Try to find existing bill or create one
      let bill;
      try {
        bill = await this.billService.getBillByOrderId(request.orderId);
      } catch (error) {
        // Bill not found, try to create it
        // We need to calculate tax/discount?
        // Basic creation based on request amount.
        // Actually createBillDto requires details.
        // For now, if bill doesn't exist, we might fail or try simple creation.
        // But assuming Order is SERVED, createBill works.
        // Simplified: We assume Invoice is created by Waiter OR auto-created here.
        // Note: createBill needs items details.
        // If we can't create efficiently, we rely on 'processPayment' logic which usually expects bill.
        // But wait, the user flow: Customer clicks Pay. Bill might not exist.
        // We should try to create it using Order details.
        // BUT BillService.createBill() fetches order details itself. Perfect.
        
         try {
             bill = await this.billService.createBill({
                 orderId: request.orderId,
                 subtotal: request.amount, // Approximate
                 // let service calc tax/total based on Order items
             });
         } catch(createError) {
             throw new BadRequestException('Cannot initiate payment: Order not ready for billing or Bill creation failed.');
         }
      }
      
      // Update Bill status/method
      await this.billService.processPayment(bill.id, BillPaymentMethod.CASH);
      // -------------------------------------

      const transactionId = this.generateTransactionId('CASH');

      this.logPaymentActivity('Initiate Cash Payment', {
        orderId: request.orderId,
        amount: request.amount,
        transactionId,
      });

      // Create payment transaction in database
      const transaction = this.transactionRepo.create({
        orderId: request.orderId,
        method: PaymentMethod.CASH,
        amount: request.amount,
        currency: request.currency || 'VND',
        description: request.description,
        status: PaymentStatus.PENDING,
        transactionId,
        customerInfo: request.customerInfo,
        userId: request.metadata?.userId,
        metadata: request.metadata,
      });

      await this.transactionRepo.save(transaction);

      // Create log entry
      await this.logRepo.save(
        this.logRepo.create({
          paymentId: transaction.id,
          action: PaymentActionType.INITIATED,
          previousStatus: null,
          newStatus: PaymentStatus.PENDING,
          data: {
            orderId: request.orderId,
            amount: request.amount,
            method: PaymentMethod.CASH,
          },
          message: 'Cash payment initiated',
        }),
      );

      return this.createPendingResult(
        transactionId,
        'Cash payment initiated, awaiting staff confirmation',
        {
          metadata: {
            requiresStaffConfirmation: true,
          },
        },
      );
    } catch (error) {
      return this.handlePaymentError(error, 'initiation');
    }
  }

  async verifyPayment(transactionId: string): Promise<PaymentVerification> {
    try {
      this.logPaymentActivity('Verify Cash Payment', { transactionId });

      // Find transaction in database
      const transaction = await this.transactionRepo.findOne({
        where: { transactionId },
      });

      if (!transaction) {
        throw new NotFoundException(`Transaction ${transactionId} not found`);
      }

      // Return current status
      return {
        transactionId,
        status: transaction.status,
        verifiedAt: transaction.verifiedAt || new Date(),
        metadata: {
          method: PaymentMethod.CASH,
          orderId: transaction.orderId,
          amount: transaction.amount,
        },
      };
    } catch (error) {
      return this.handlePaymentError(error, 'verification');
    }
  }

  async handleCallback(_data: any): Promise<PaymentVerification> {
    // Cash payment doesn't have callbacks
    throw new BadRequestException('Cash payment does not support callbacks');
  }

  async cancelPayment(transactionId: string): Promise<PaymentResult> {
    try {
      this.logPaymentActivity('Cancel Cash Payment', { transactionId });

      // Find transaction
      const transaction = await this.transactionRepo.findOne({
        where: { transactionId },
      });

      if (!transaction) {
        throw new NotFoundException(`Transaction ${transactionId} not found`);
      }

      // Update status to cancelled
      const previousStatus = transaction.status;
      transaction.status = PaymentStatus.CANCELLED;
      await this.transactionRepo.save(transaction);

      // Log the cancellation
      await this.logRepo.save(
        this.logRepo.create({
          paymentId: transaction.id,
          action: PaymentActionType.CANCELLED,
          previousStatus,
          newStatus: PaymentStatus.CANCELLED,
          message: 'Cash payment cancelled',
        }),
      );

      return this.createSuccessResult(transactionId, 'Cash payment cancelled successfully');
    } catch (error) {
      return this.handlePaymentError(error, 'cancellation');
    }
  }

  /**
   * Confirm cash payment (called by staff)
   */
  async confirmPayment(transactionId: string, staffId?: string): Promise<PaymentResult> {
    try {
      this.logPaymentActivity('Confirm Cash Payment', { transactionId, staffId });

      // Find transaction
      const transaction = await this.transactionRepo.findOne({
        where: { transactionId },
      });

      if (!transaction) {
        throw new NotFoundException(`Transaction ${transactionId} not found`);
      }

      if (transaction.status !== PaymentStatus.PENDING) {
        throw new BadRequestException(
          `Transaction ${transactionId} cannot be confirmed. Current status: ${transaction.status}`,
        );
      }

      // Update status to success
      const previousStatus = transaction.status;
      transaction.status = PaymentStatus.SUCCESS;
      transaction.verifiedAt = new Date();
      if (staffId) {
        transaction.metadata = {
          ...transaction.metadata,
          confirmedBy: staffId,
          confirmedAt: new Date().toISOString(),
        };
      }
      await this.transactionRepo.save(transaction);

      // Log the confirmation
      await this.logRepo.save(
        this.logRepo.create({
          paymentId: transaction.id,
          action: PaymentActionType.VERIFIED,
          previousStatus,
          newStatus: PaymentStatus.SUCCESS,
          data: { staffId },
          message: 'Cash payment confirmed by staff',
        }),
      );

      return this.createSuccessResult(transactionId, 'Cash payment confirmed successfully', {
        metadata: {
          confirmedBy: staffId,
          confirmedAt: transaction.verifiedAt,
        },
      });
    } catch (error) {
      return this.handlePaymentError(error, 'confirmation');
    }
  }
}
