import { Repository } from 'typeorm';

import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { PAYMENT_STRATEGIES } from '../constants';
import { PaymentTransactionEntity } from '../entities';
import {
  PaymentMethod,
  PaymentRequest,
  PaymentResult,
  PaymentStatus,
  PaymentVerification,
} from '../interfaces';
import type { BasePaymentStrategy } from '../strategies';
import { CashPaymentStrategy } from '../strategies';

/**
 * Payment service that manages different payment strategies
 */
@Injectable()
export class PaymentService {
  constructor(
    @Inject(PAYMENT_STRATEGIES)
    private readonly strategies: BasePaymentStrategy[],
    @InjectRepository(PaymentTransactionEntity)
    private readonly transactionRepo: Repository<PaymentTransactionEntity>,
  ) {}

  /**
   * Get a specific payment strategy by method
   */
  private getStrategy(method: PaymentMethod): BasePaymentStrategy {
    const strategy = this.strategies.find(s => s.method === method);
    if (!strategy) {
      throw new NotFoundException(`Payment strategy for method '${method}' not found`);
    }
    return strategy;
  }

  /**
   * Get all available payment methods
   */
  getAvailableMethods(): PaymentMethod[] {
    return this.strategies.map(s => s.method);
  }

  /**
   * Get user's transaction history
   */
  async getUserTransactions(
    userId: string,
    filters?: { status?: PaymentStatus; page?: number; limit?: number },
  ) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const queryBuilder = this.transactionRepo
      .createQueryBuilder('transaction')
      .where('transaction.userId = :userId', { userId })
      .orderBy('transaction.createdAt', 'DESC');

    if (filters?.status) {
      queryBuilder.andWhere('transaction.status = :status', { status: filters.status });
    }

    const [data, total] = await queryBuilder.skip(skip).take(limit).getManyAndCount();

    return {
      data,
      meta: {
        total,
        perPage: limit,
        currentPage: page,
        lastPage: Math.ceil(total / limit),
        firstPage: 1,
        firstPageUrl: `?page=1&limit=${limit}`,
        lastPageUrl: `?page=${Math.ceil(total / limit)}&limit=${limit}`,
        nextPageUrl: page < Math.ceil(total / limit) ? `?page=${page + 1}&limit=${limit}` : null,
        previousPageUrl: page > 1 ? `?page=${page - 1}&limit=${limit}` : null,
      },
    };
  }

  /**
   * Initiate a new payment
   */
  async initiatePayment(request: PaymentRequest): Promise<PaymentResult> {
    const method = request.metadata?.method as PaymentMethod;
    const strategy = this.getStrategy(method);
    return await strategy.initiatePayment(request);
  }

  /**
   * Verify payment status
   */
  async verifyPayment(transactionId: string): Promise<PaymentVerification> {
    const transaction = await this.transactionRepo.findOne({
      where: { transactionId },
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction ${transactionId} not found`);
    }

    const strategy = this.getStrategy(transaction.method);
    return await strategy.verifyPayment(transactionId);
  }

  /**
   * Confirm cash payment (staff only)
   */
  async confirmCashPayment(transactionId: string, staffId?: string): Promise<PaymentResult> {
    const transaction = await this.transactionRepo.findOne({
      where: { transactionId },
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction ${transactionId} not found`);
    }

    if (transaction.method !== PaymentMethod.CASH) {
      throw new BadRequestException('Only cash payments can be confirmed via this endpoint');
    }

    const strategy = this.getStrategy(PaymentMethod.CASH) as CashPaymentStrategy;
    return await strategy.confirmPayment(transactionId, staffId);
  }

  /**
   * Confirm all pending transactions for an order (called by BillService)
   */
  async confirmTransactionsByOrder(orderId: string): Promise<void> {
    const transactions = await this.transactionRepo.find({
      where: { 
        orderId, 
        status: PaymentStatus.PENDING 
      },
    });

    for (const transaction of transactions) {
      // We can reuse cancel or just update status manually if strategy doesn't support generic confirm
      // Ideally usage of strategy.confirmPayment is best but it requires transactionId
      // For now, simpler: Update status directly or use existing confirm logic
      
      // If method is CASH, use strategy logic
      if (transaction.method === PaymentMethod.CASH) {
         try {
           const strategy = this.getStrategy(PaymentMethod.CASH) as CashPaymentStrategy;
           await strategy.confirmPayment(transaction.transactionId);
         } catch (e) {
           console.error(`Failed to confirm transaction ${transaction.transactionId}`, e);
         }
      } else {
         // Other methods usually auto-confirm. If pending, maybe force success?
         transaction.status = PaymentStatus.SUCCESS;
         transaction.verifiedAt = new Date();
         await this.transactionRepo.save(transaction);
      }
    }
  }

  /**
   * Cancel a payment
   */
  async cancelPayment(transactionId: string): Promise<PaymentResult> {
    const transaction = await this.transactionRepo.findOne({
      where: { transactionId },
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction ${transactionId} not found`);
    }

    const strategy = this.getStrategy(transaction.method);
    return await strategy.cancelPayment(transactionId);
  }

  /**
   * Handle payment callback from gateway
   */
  async handleCallback(method: PaymentMethod, data: any): Promise<PaymentVerification> {
    const strategy = this.getStrategy(method);
    return await strategy.handleCallback(data);
  }
}
