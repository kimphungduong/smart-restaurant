import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

import { NOTIFICATION_STRATEGIES } from '../constants';
import type {
  INotificationStrategy,
  NotificationMessage,
  NotificationMessageData,
  NotificationMessageType,
} from '../interfaces';

@Injectable()
export class NotiMessageService {
  private readonly logger = new Logger(NotiMessageService.name);

  constructor(
    @Inject(NOTIFICATION_STRATEGIES)
    private readonly strategyList: INotificationStrategy[],
  ) {
    this.logger.log(`Loaded ${this.strategyList.length} notification strategies`);
  }

  /**
   * Create notification message for specific type
   */
  createNotification(
    type: NotificationMessageType,
    data: NotificationMessageData,
  ): NotificationMessage {
    const strategy = this.strategyList.find(s => s.getType() === type);

    if (!strategy) {
      this.logger.error(`No strategy found for notification type: ${type}`);
      throw new BadRequestException(`Unsupported notification type: ${type}`);
    }

    if (!strategy.validateData(data)) {
      this.logger.error(`Invalid data for notification type: ${type}`, data);
      throw new BadRequestException(`Invalid data for notification type: ${type}`);
    }

    try {
      const message = strategy.createMessage(data);
      this.logger.log(`Created notification message for type: ${type}`);
      return message;
    } catch (error) {
      this.logger.error(`Failed to create notification message: ${error.message}`, error.stack);
      throw new InternalServerErrorException(
        `Failed to create notification message: ${error.message}`,
      );
    }
  }

  /**
   * Get all supported notification types
   */
  getSupportedTypes(): NotificationMessageType[] {
    return this.strategyList.map(s => s.getType());
  }

  /**
   * Check if notification type is supported
   */
  isTypeSupported(type: NotificationMessageType): boolean {
    return this.strategyList.some(s => s.getType() === type);
  }
}
