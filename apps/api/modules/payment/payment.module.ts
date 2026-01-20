import { DynamicModule, forwardRef, Module, type Provider } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OrderModule } from '../order/order.module';
import { PAYMENT_STRATEGIES } from './constants';
import { PaymentController } from './controllers';
import { PaymentCallbackEntity, PaymentLogEntity, PaymentTransactionEntity } from './entities';
import { PaymentService } from './services';
import type { BasePaymentStrategy } from './strategies';
import { BankTransferPaymentStrategy } from './strategies/bank-transfer.strategy';
import { CashPaymentStrategy } from './strategies/cash.strategy';
import { MomoPaymentStrategy } from './strategies/momo.strategy';

export interface PaymentModuleOptions {
  strategies?: Provider<BasePaymentStrategy>[];
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PaymentTransactionEntity,
      PaymentLogEntity,
      PaymentCallbackEntity,
    ]),
    forwardRef(() => OrderModule),
  ],
  controllers: [PaymentController],
  providers: [
    PaymentService,
    CashPaymentStrategy,
    MomoPaymentStrategy,
    BankTransferPaymentStrategy,
    {
      provide: PAYMENT_STRATEGIES,
      useFactory: (
        cash: CashPaymentStrategy,
        momo: MomoPaymentStrategy,
        transfer: BankTransferPaymentStrategy,
      ) => [cash, momo, transfer],
      inject: [CashPaymentStrategy, MomoPaymentStrategy, BankTransferPaymentStrategy],
    },
  ],
  exports: [
    TypeOrmModule,
    PAYMENT_STRATEGIES,
    PaymentService,
    CashPaymentStrategy,
    MomoPaymentStrategy,
    BankTransferPaymentStrategy,
  ],
})
export class PaymentModule {
  static forRoot(options: PaymentModuleOptions = {}): DynamicModule {
    // Return self, as we are now static. 
    // Options support is removed for simplicity as it wasn't used effectively.
    return {
      module: PaymentModule,
    };
  }

  static forFeature(strategies: any[]): DynamicModule {
    return {
      module: PaymentModule,
      providers: [...strategies],
      exports: [...strategies],
    };
  }
}
