import { DynamicModule, Module, type Provider } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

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

@Module({})
export class PaymentModule {
  static forRoot(options: PaymentModuleOptions = {}): DynamicModule {
    const strategies = options.strategies || [
      CashPaymentStrategy,
      MomoPaymentStrategy,
      BankTransferPaymentStrategy,
    ];

    return {
      module: PaymentModule,
      imports: [
        TypeOrmModule.forFeature([
          PaymentTransactionEntity,
          PaymentLogEntity,
          PaymentCallbackEntity,
        ]),
      ],
      controllers: [PaymentController],
      providers: [
        PaymentService,
        CashPaymentStrategy,
        MomoPaymentStrategy,
        BankTransferPaymentStrategy,
        {
          provide: PAYMENT_STRATEGIES,
          useFactory: (...strategies: BasePaymentStrategy[]) => strategies,
          inject: [...(strategies as any)],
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
