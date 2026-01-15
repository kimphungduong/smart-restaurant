import { Mapper } from '@app/common';
import { Injectable } from '@nestjs/common';

import { NotificationMessageType } from '../../noti-message';
import { NOTIFICATION_TYPE, NotificationTypeValue } from '../constants';

/**
 * Mapper for NotificationType to NotificationMessageType
 * Maps public notification types to internal noti-message types
 */
@Injectable()
export class NotificationToMessageMapper extends Mapper<
  NotificationTypeValue,
  NotificationMessageType | null
> {
  map(source: NotificationTypeValue): NotificationMessageType | null {
    switch (source) {
      case NOTIFICATION_TYPE.WELCOME:
        return NotificationMessageType.WELCOME;
      case NOTIFICATION_TYPE.PASSWORD_RESET:
        return NotificationMessageType.PASSWORD_RESET;
      case NOTIFICATION_TYPE.ADMIN_CUSTOM:
        return NotificationMessageType.ADMIN_CUSTOM;
      case NOTIFICATION_TYPE.ORDER_CREATED:
        return NotificationMessageType.ORDER_CREATED;
      case NOTIFICATION_TYPE.ORDER_CONFIRMED:
        return NotificationMessageType.ORDER_CONFIRMED;
      case NOTIFICATION_TYPE.ORDER_PREPARING:
        return NotificationMessageType.ORDER_PREPARING;
      case NOTIFICATION_TYPE.ORDER_READY:
        return NotificationMessageType.ORDER_READY;
      case NOTIFICATION_TYPE.ORDER_COMPLETED:
        return NotificationMessageType.ORDER_COMPLETED;
      case NOTIFICATION_TYPE.ORDER_CANCELLED:
        return NotificationMessageType.ORDER_CANCELLED;
      case NOTIFICATION_TYPE.PAYMENT_SUCCESS:
        return NotificationMessageType.PAYMENT_SUCCESS;
      case NOTIFICATION_TYPE.PAYMENT_FAILED:
        return NotificationMessageType.PAYMENT_FAILED;
      case NOTIFICATION_TYPE.PAYMENT_REFUNDED:
        return NotificationMessageType.PAYMENT_REFUNDED;
      case NOTIFICATION_TYPE.PROMOTION_NEW:
        return NotificationMessageType.PROMOTION_NEW;
      case NOTIFICATION_TYPE.PROMOTION_EXPIRING:
        return NotificationMessageType.PROMOTION_EXPIRING;
      case NOTIFICATION_TYPE.MESSAGE_NEW:
        return NotificationMessageType.MESSAGE_NEW;
      case NOTIFICATION_TYPE.MESSAGE_REPLY:
        return NotificationMessageType.MESSAGE_REPLY;
      case NOTIFICATION_TYPE.REMINDER_FEEDBACK:
        return NotificationMessageType.REMINDER_FEEDBACK;
      case NOTIFICATION_TYPE.REMINDER_BOOKING:
        return NotificationMessageType.REMINDER_BOOKING;
      case NOTIFICATION_TYPE.NEWSLETTER_GENERAL:
        return NotificationMessageType.NEWSLETTER_GENERAL;
      default:
        return null;
    }
  }

  /**
   * Check if notification type has a message strategy
   */
  hasMessageStrategy(type: NotificationTypeValue): boolean {
    return this.map(type) !== null;
  }
}
