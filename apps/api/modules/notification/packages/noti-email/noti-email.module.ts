import { DynamicModule, Module, type Provider } from '@nestjs/common';

import { EMAIL_STRATEGIES } from './constants';
import { NotiEmailController } from './controllers/noti-email.controller';
import { IEmailStrategy } from './interfaces/email-strategy.interface';
import { EmailTemplateService } from './services/email-template.service';
import { NotiEmailService } from './services/noti-email.service';
import {
  EmailVerificationStrategy,
  OrderConfirmationEmailStrategy,
  PasswordResetEmailStrategy,
  PasswordResetSuccessEmailStrategy,
  PaymentReceiptEmailStrategy,
  WelcomeEmailStrategy,
} from './strategies';

export interface NotiEmailModuleOptions {
  strategies?: Provider<IEmailStrategy>[];
}

@Module({})
export class NotiEmailModule {
  static forRoot(options: NotiEmailModuleOptions = {}): DynamicModule {
    const strategies = options.strategies || [
      WelcomeEmailStrategy,
      PasswordResetEmailStrategy,
      PasswordResetSuccessEmailStrategy,
      OrderConfirmationEmailStrategy,
      PaymentReceiptEmailStrategy,
      EmailVerificationStrategy,
    ];

    return {
      module: NotiEmailModule,
      controllers: [NotiEmailController],
      providers: [
        // Services
        NotiEmailService,
        EmailTemplateService,

        // All strategies
        ...strategies,

        // Strategies array provider
        {
          provide: EMAIL_STRATEGIES,
          useFactory: (...strategyInstances: IEmailStrategy[]) => {
            return strategyInstances;
          },
          inject: [...(strategies as any)],
        },
      ],
      exports: [NotiEmailService, EmailTemplateService, EMAIL_STRATEGIES],
    };
  }

  static forFeature(strategies: Provider<IEmailStrategy>[]): DynamicModule {
    return {
      module: NotiEmailModule,
      providers: [...strategies],
      exports: [...strategies],
    };
  }
}
