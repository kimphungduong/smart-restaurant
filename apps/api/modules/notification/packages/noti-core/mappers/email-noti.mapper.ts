import { Mapper } from '@app/common';
import { Injectable } from '@nestjs/common';

import { EMAIL_TEMPLATES, EmailTemplateName } from '../../noti-email';
import { NOTIFICATION_TYPE, NotificationTypeValue } from '../constants';

/**
 * Mapper for NotificationType to Email Template
 * Maps notification types to corresponding email templates
 */
@Injectable()
export class NotificationToEmailMapper extends Mapper<
  NotificationTypeValue,
  EmailTemplateName | null
> {
  map(source: NotificationTypeValue): EmailTemplateName | null {
    switch (source) {
      case NOTIFICATION_TYPE.WELCOME:
        return EMAIL_TEMPLATES.WELCOME;
      case NOTIFICATION_TYPE.PASSWORD_RESET:
        return EMAIL_TEMPLATES.PASSWORD_RESET;
      case NOTIFICATION_TYPE.PASSWORD_RESET_SUCCESS:
        return EMAIL_TEMPLATES.PASSWORD_RESET_SUCCESS;
      case NOTIFICATION_TYPE.ORDER_CREATED:
      case NOTIFICATION_TYPE.ORDER_CONFIRMED:
        return EMAIL_TEMPLATES.ORDER_CONFIRMATION;
      case NOTIFICATION_TYPE.PAYMENT_SUCCESS:
        return EMAIL_TEMPLATES.PAYMENT_RECEIPT;
      case NOTIFICATION_TYPE.EMAIL_VERIFICATION:
        return EMAIL_TEMPLATES.EMAIL_VERIFICATION;
      default:
        return null;
    }
  }

  /**
   * Check if notification type has an email template
   */
  hasEmailTemplate(type: NotificationTypeValue): boolean {
    return this.map(type) !== null;
  }
}
