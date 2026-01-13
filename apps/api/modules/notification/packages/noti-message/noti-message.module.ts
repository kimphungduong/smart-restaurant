import { DynamicModule, Module, type Provider } from '@nestjs/common';

import { NOTIFICATION_STRATEGIES } from './constants';
import { NotiMessageController } from './controllers';
import type { INotificationStrategy } from './interfaces';
import { MarkdownTemplateService, NotiMessageService } from './services';
import {
  AdminCustomStrategy,
  MessageNewStrategy,
  MessageReplyStrategy,
  NewsletterGeneralStrategy,
  OrderCancelledStrategy,
  OrderCompletedStrategy,
  OrderConfirmedStrategy,
  OrderCreatedStrategy,
  OrderPreparingStrategy,
  OrderReadyStrategy,
  PaymentFailedStrategy,
  PaymentRefundedStrategy,
  PaymentSuccessStrategy,
  PromotionExpiringStrategy,
  PromotionNewStrategy,
  ReminderBookingStrategy,
  ReminderFeedbackStrategy,
} from './strategies';

export interface NotiMessageModuleOptions {
  strategies?: Provider<INotificationStrategy>[];
}

@Module({})
export class NotiMessageModule {
  static forRoot(options: NotiMessageModuleOptions = {}): DynamicModule {
    const strategies = options.strategies || [
      OrderCreatedStrategy,
      OrderConfirmedStrategy,
      OrderPreparingStrategy,
      OrderReadyStrategy,
      OrderCompletedStrategy,
      OrderCancelledStrategy,
      PaymentSuccessStrategy,
      PaymentFailedStrategy,
      PaymentRefundedStrategy,
      PromotionNewStrategy,
      PromotionExpiringStrategy,
      MessageNewStrategy,
      MessageReplyStrategy,
      ReminderBookingStrategy,
      ReminderFeedbackStrategy,
      NewsletterGeneralStrategy,
      AdminCustomStrategy,
    ];

    return {
      module: NotiMessageModule,
      controllers: [NotiMessageController],
      providers: [
        // Services
        NotiMessageService,
        MarkdownTemplateService,

        // All strategies
        ...strategies,

        // Strategies array provider
        {
          provide: NOTIFICATION_STRATEGIES,
          useFactory: (
            markdownService: MarkdownTemplateService,
            ...strategyInstances: INotificationStrategy[]
          ) => {
            // Inject markdown service into all strategies
            strategyInstances.forEach(strategy => {
              if ('setMarkdownTemplateService' in strategy) {
                (strategy as any).setMarkdownTemplateService(markdownService);
              }
            });
            return strategyInstances;
          },
          inject: [MarkdownTemplateService, ...(strategies as any)],
        },
      ],
      exports: [NotiMessageService, MarkdownTemplateService, NOTIFICATION_STRATEGIES],
    };
  }

  static forFeature(strategies: Provider<INotificationStrategy>[]): DynamicModule {
    return {
      module: NotiMessageModule,
      providers: [...strategies],
      exports: [...strategies],
    };
  }
}
