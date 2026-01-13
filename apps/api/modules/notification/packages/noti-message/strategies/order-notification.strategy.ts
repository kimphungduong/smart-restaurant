import { Injectable } from '@nestjs/common';

import type { NotificationMessage, NotificationMessageData } from '../interfaces';
import { NotificationMessageType } from '../interfaces';
import { BaseNotificationStrategy } from './base-notification.strategy';

@Injectable()
export class OrderCreatedStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.ORDER_CREATED;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');
    const totalAmount = this.getValue(data, 'totalAmount', 0);
    const items = this.getValue(data, 'items', []);
    const tableNumber = this.getValue(data, 'tableNumber');

    // Prepare data for template
    const templateData = {
      orderId,
      totalAmount: this.formatCurrency(totalAmount),
      items: items.map((item: any) => ({
        ...item,
        itemTotal:
          item.price && item.quantity ? this.formatCurrency(item.price * item.quantity) : null,
      })),
      tableNumber,
    };

    return {
      type: this.getType(),
      title: 'Đơn hàng đã được tạo',
      body: `Đơn hàng #${orderId} của bạn đã được tạo thành công. Tổng tiền: ${this.formatCurrency(totalAmount)}`,
      markdown: this.getMarkdown(templateData),
      data: {
        orderId,
        totalAmount,
        items,
        tableNumber,
      },
      icon: '/icons/order-created.png',
      actionUrl: `/orders/${orderId}`,
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId;
  }
}

@Injectable()
export class OrderConfirmedStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.ORDER_CONFIRMED;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');
    const estimatedTime = this.getValue(data, 'estimatedTime', '30 phút');
    const confirmedBy = this.getValue(data, 'confirmedBy');

    const templateData = {
      orderId,
      estimatedTime,
      confirmedBy,
    };

    return {
      type: this.getType(),
      title: 'Đơn hàng đã được xác nhận',
      body: `Đơn hàng #${orderId} đã được xác nhận và đang được chuẩn bị. Thời gian dự kiến: ${estimatedTime}`,
      markdown: this.getMarkdown(templateData),
      data: {
        orderId,
        estimatedTime,
        confirmedBy,
      },
      icon: '/icons/order-confirmed.png',
      actionUrl: `/orders/${orderId}`,
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId;
  }
}

@Injectable()
export class OrderPreparingStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.ORDER_PREPARING;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');
    const progress = this.getValue(data, 'progress');

    const templateData = {
      orderId,
      progress,
    };

    return {
      type: this.getType(),
      title: 'Đang chuẩn bị món ăn',
      body: `Bếp đang chuẩn bị món ăn cho đơn hàng #${orderId} của bạn`,
      markdown: this.getMarkdown(templateData),
      data: {
        orderId,
        progress,
      },
      icon: '/icons/order-preparing.png',
      actionUrl: `/orders/${orderId}`,
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId;
  }
}

@Injectable()
export class OrderReadyStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.ORDER_READY;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');
    const tableNumber = this.getValue(data, 'tableNumber');

    const templateData = {
      orderId,
      tableNumber,
    };

    return {
      type: this.getType(),
      title: 'Món ăn đã sẵn sàng',
      body: tableNumber
        ? `Đơn hàng #${orderId} đã sẵn sàng và được phục vụ tại bàn ${tableNumber}`
        : `Đơn hàng #${orderId} của bạn đã sẵn sàng`,
      markdown: this.getMarkdown(templateData),
      data: {
        orderId,
        tableNumber,
      },
      icon: '/icons/order-ready.png',
      actionUrl: `/orders/${orderId}`,
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId;
  }
}

@Injectable()
export class OrderCompletedStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.ORDER_COMPLETED;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');
    const totalAmount = this.getValue(data, 'totalAmount', 0);
    const rating = this.getValue(data, 'rating');

    const templateData = {
      orderId,
      totalAmount: this.formatCurrency(totalAmount),
      rating,
    };

    return {
      type: this.getType(),
      title: 'Đơn hàng hoàn thành',
      body: `Cảm ơn bạn đã sử dụng dịch vụ! Đơn hàng #${orderId} đã hoàn thành. Tổng tiền: ${this.formatCurrency(totalAmount)}`,
      markdown: this.getMarkdown(templateData),
      data: {
        orderId,
        totalAmount,
        rating,
      },
      icon: '/icons/order-completed.png',
      actionUrl: `/orders/${orderId}`,
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId;
  }
}

@Injectable()
export class OrderCancelledStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.ORDER_CANCELLED;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');
    const reason = this.getValue(data, 'reason', 'Không có lý do');
    const cancelledBy = this.getValue(data, 'cancelledBy');
    const refundAmount = this.getValue(data, 'refundAmount');

    const templateData = {
      orderId,
      reason,
      cancelledBy,
      refundAmount: refundAmount ? this.formatCurrency(refundAmount) : null,
    };

    return {
      type: this.getType(),
      title: 'Đơn hàng đã bị hủy',
      body: `Đơn hàng #${orderId} đã bị hủy. Lý do: ${reason}`,
      markdown: this.getMarkdown(templateData),
      data: {
        orderId,
        reason,
        cancelledBy,
        refundAmount,
      },
      icon: '/icons/order-cancelled.png',
      actionUrl: `/orders/${orderId}`,
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId;
  }
}
