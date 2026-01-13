import { Injectable } from '@nestjs/common';

import type { NotificationMessage, NotificationMessageData } from '../interfaces';
import { NotificationMessageType } from '../interfaces';
import { BaseNotificationStrategy } from './base-notification.strategy';

@Injectable()
export class PromotionNewStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.PROMOTION_NEW;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const title = this.getValue(data, 'title', 'Khuyến mãi mới');
    const description = this.getValue(data, 'description', '');
    const discountPercent = this.getValue(data, 'discountPercent');
    const promotionId = this.getValue(data, 'promotionId');

    const body = discountPercent
      ? `🎉 ${title} - Giảm ${discountPercent}%! ${description}`
      : `🎉 ${title}! ${description}`;

    const templateData = {
      title,
      description,
      discountPercent,
      promotionId,
    };

    return {
      type: this.getType(),
      title: 'Khuyến mãi mới',
      body,
      data: {
        title,
        description,
        discountPercent,
        promotionId,
      },
      icon: '/icons/promotion.png',
      image: this.getValue(data, 'image'),
      actionUrl: promotionId ? `/promotions/${promotionId}` : '/promotions',
      markdown: this.getMarkdown(templateData),
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.title;
  }
}

@Injectable()
export class PromotionExpiringStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.PROMOTION_EXPIRING;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const title = this.getValue(data, 'title', 'Khuyến mãi');
    const expiryDate = this.getValue(data, 'expiryDate');
    const promotionId = this.getValue(data, 'promotionId');

    const templateData = {
      title,
      expiryDate: this.formatDate(expiryDate),
      promotionId,
    };

    return {
      type: this.getType(),
      title: 'Khuyến mãi sắp hết hạn',
      body: `⏰ ${title} sắp hết hạn vào ${this.formatDate(expiryDate)}. Đừng bỏ lỡ!`,
      data: {
        title,
        expiryDate,
        promotionId,
      },
      icon: '/icons/promotion-expiring.png',
      actionUrl: promotionId ? `/promotions/${promotionId}` : '/promotions',
      markdown: this.getMarkdown(templateData),
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.title && !!data.expiryDate;
  }
}
