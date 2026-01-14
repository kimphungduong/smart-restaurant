import { Injectable } from '@nestjs/common';

import type { NotificationMessage, NotificationMessageData } from '../interfaces';
import { NotificationMessageType } from '../interfaces';
import { BaseNotificationStrategy } from './base-notification.strategy';

@Injectable()
export class ReminderBookingStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.REMINDER_BOOKING;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const bookingTime = this.getValue(data, 'bookingTime');
    const tableNumber = this.getValue(data, 'tableNumber');
    const bookingId = this.getValue(data, 'bookingId');

    const templateData = {
      bookingTime: this.formatDate(bookingTime),
      tableNumber,
      bookingId,
    };

    return {
      type: this.getType(),
      title: 'Nhắc nhở đặt bàn',
      body: `Bạn có lịch đặt bàn ${tableNumber} vào ${this.formatDate(bookingTime)}. Vui lòng đến đúng giờ!`,
      data: {
        bookingTime,
        tableNumber,
        bookingId,
      },
      icon: '/icons/reminder-booking.png',
      actionUrl: bookingId ? `/bookings/${bookingId}` : '/bookings',
      markdown: this.getMarkdown(templateData),
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.bookingTime;
  }
}

@Injectable()
export class ReminderFeedbackStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.REMINDER_FEEDBACK;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');

    const templateData = {
      orderId,
    };

    return {
      type: this.getType(),
      title: 'Đánh giá đơn hàng',
      body: `Bạn đã hài lòng với đơn hàng #${orderId}? Hãy để lại đánh giá của bạn!`,
      data: {
        orderId,
      },
      icon: '/icons/reminder-feedback.png',
      actionUrl: `/orders/${orderId}/review`,
      markdown: this.getMarkdown(templateData),
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId;
  }
}

@Injectable()
export class NewsletterGeneralStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.NEWSLETTER_GENERAL;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const title = this.getValue(data, 'title', 'Tin tức mới');
    const content = this.getValue(data, 'content', '');
    const newsletterId = this.getValue(data, 'newsletterId');

    const templateData = {
      title,
      content,
      newsletterId,
    };

    return {
      type: this.getType(),
      title,
      body: content.length > 150 ? `${content.substring(0, 150)}...` : content,
      data: {
        title,
        content,
        newsletterId,
      },
      icon: '/icons/newsletter.png',
      image: this.getValue(data, 'image'),
      actionUrl: newsletterId ? `/newsletters/${newsletterId}` : '/newsletters',
      markdown: this.getMarkdown(templateData),
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.title && !!data.content;
  }
}
