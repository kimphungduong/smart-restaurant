import { Injectable } from '@nestjs/common';

import type { NotificationMessage, NotificationMessageData } from '../interfaces';
import { NotificationMessageType } from '../interfaces';
import { BaseNotificationStrategy } from './base-notification.strategy';

/**
 * Strategy for custom admin notifications
 * Allows admin to send arbitrary notifications with custom content
 */
@Injectable()
export class AdminCustomStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.ADMIN_CUSTOM;
  }

  validateData(data: NotificationMessageData): boolean {
    return !!(data.title && data.body);
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const title = this.getValue(data, 'title', 'Thông báo từ hệ thống');
    const body = this.getValue(data, 'body', '');
    const customMarkdown = this.getValue(data, 'markdown');

    const templateData = {
      title,
      body,
    };

    return {
      type: this.getType(),
      title,
      body,
      data: {
        ...data,
        timestamp: new Date().toISOString(),
      },
      icon: this.getValue(data, 'icon'),
      image: this.getValue(data, 'image'),
      actionUrl: this.getValue(data, 'actionUrl'),
      markdown: customMarkdown || this.getMarkdown(templateData),
    };
  }
}
