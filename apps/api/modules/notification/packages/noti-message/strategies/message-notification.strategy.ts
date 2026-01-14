import { Injectable } from '@nestjs/common';

import type { NotificationMessage, NotificationMessageData } from '../interfaces';
import { NotificationMessageType } from '../interfaces';
import { BaseNotificationStrategy } from './base-notification.strategy';

@Injectable()
export class MessageNewStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.MESSAGE_NEW;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const senderName = this.getValue(data, 'senderName', 'Người dùng');
    const message = this.getValue(data, 'message', '');
    const messageId = this.getValue(data, 'messageId');

    const templateData = {
      senderName,
      message,
      messageId,
    };

    return {
      type: this.getType(),
      title: `Tin nhắn mới từ ${senderName}`,
      body: message.length > 100 ? `${message.substring(0, 100)}...` : message,
      data: {
        senderName,
        message,
        messageId,
      },
      icon: '/icons/message.png',
      actionUrl: messageId ? `/messages/${messageId}` : '/messages',
      markdown: this.getMarkdown(templateData),
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.senderName && !!data.message;
  }
}

@Injectable()
export class MessageReplyStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.MESSAGE_REPLY;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const senderName = this.getValue(data, 'senderName', 'Người dùng');
    const message = this.getValue(data, 'message', '');
    const messageId = this.getValue(data, 'messageId');

    const templateData = {
      senderName,
      message,
      messageId,
    };

    return {
      type: this.getType(),
      title: `${senderName} đã trả lời`,
      body: message.length > 100 ? `${message.substring(0, 100)}...` : message,
      data: {
        senderName,
        message,
        messageId,
      },
      icon: '/icons/message-reply.png',
      actionUrl: messageId ? `/messages/${messageId}` : '/messages',
      markdown: this.getMarkdown(templateData),
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.senderName && !!data.message;
  }
}
