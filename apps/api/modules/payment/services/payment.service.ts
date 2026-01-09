import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { PAYMENT_STRATEGIES } from '../constants';
import { PaymentMethod } from '../interfaces';
import type { BasePaymentStrategy } from '../strategies';

/**
 * Payment service that manages different payment strategies
 */
@Injectable()
export class PaymentService {
  private readonly strategyMap: Map<PaymentMethod, BasePaymentStrategy>;

  constructor(
    @Inject(PAYMENT_STRATEGIES)
    private readonly strategies: BasePaymentStrategy[],
  ) {
    this.strategyMap = new Map();
    this.initializeStrategies();
  }

  /**
   * Initialize and map all payment strategies
   */
  private initializeStrategies(): void {
    for (const strategy of this.strategies) {
      this.strategyMap.set(strategy.method, strategy);
    }
  }

  /**
   * Get a specific payment strategy by method
   */
  getStrategy(method: PaymentMethod): BasePaymentStrategy {
    const strategy = this.strategyMap.get(method);
    if (!strategy) {
      throw new NotFoundException(`Payment strategy for method '${method}' not found`);
    }
    return strategy;
  }

  /**
   * Get all available payment methods
   */
  getAvailablePaymentMethods(): PaymentMethod[] {
    return Array.from(this.strategyMap.keys());
  }

  /**
   * Check if a payment method is supported
   */
  isMethodSupported(method: PaymentMethod): boolean {
    return this.strategyMap.has(method);
  }
}
