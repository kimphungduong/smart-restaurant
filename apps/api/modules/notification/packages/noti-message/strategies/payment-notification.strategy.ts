import { Injectable } from '@nestjs/common';

import type { NotificationMessage, NotificationMessageData } from '../interfaces';
import { NotificationMessageType } from '../interfaces';
import { BaseNotificationStrategy } from './base-notification.strategy';

@Injectable()
export class PaymentSuccessStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.PAYMENT_SUCCESS;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');
    const amount = this.getValue(data, 'amount', 0);
    const paymentMethod = this.getValue(data, 'paymentMethod', 'Không xác định');
    const transactionId = this.getValue(data, 'transactionId');
    const paymentTime = this.getValue(data, 'paymentTime');

    const templateData = {
      orderId,
      amount: this.formatCurrency(amount),
      paymentMethod,
      transactionId,
      paymentTime: paymentTime ? this.formatDate(new Date(paymentTime)) : null,
    };

    return {
      type: this.getType(),
      title: 'Thanh toán thành công',
      body: `Thanh toán ${this.formatCurrency(amount)} cho đơn hàng #${orderId} qua ${paymentMethod} thành công`,
      markdown: this.getMarkdown(templateData),
      data: {
        orderId,
        amount,
        paymentMethod,
        transactionId,
        paymentTime,
      },
      icon: '/icons/payment-success.png',
      actionUrl: `/orders/${orderId}`,
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId && !!data.amount;
  }
}

@Injectable()
export class PaymentFailedStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.PAYMENT_FAILED;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');
    const amount = this.getValue(data, 'amount', 0);
    const reason = this.getValue(data, 'reason', 'Không xác định');
    const paymentMethod = this.getValue(data, 'paymentMethod');

    const templateData = {
      orderId,
      amount: this.formatCurrency(amount),
      paymentMethod,
      reason,
    };

    return {
      type: this.getType(),
      title: 'Thanh toán thất bại',
      body: `Thanh toán ${this.formatCurrency(amount)} cho đơn hàng #${orderId} thất bại. Lý do: ${reason}`,
      markdown: this.getMarkdown(templateData),
      data: {
        orderId,
        amount,
        reason,
        paymentMethod,
      },
      icon: '/icons/payment-failed.png',
      actionUrl: `/orders/${orderId}`,
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId;
  }
}

@Injectable()
export class PaymentRefundedStrategy extends BaseNotificationStrategy {
  getType(): NotificationMessageType {
    return NotificationMessageType.PAYMENT_REFUNDED;
  }

  createMessage(data: NotificationMessageData): NotificationMessage {
    const orderId = this.getValue(data, 'orderId', 'N/A');
    const amount = this.getValue(data, 'amount', 0);
    const refundMethod = this.getValue(data, 'refundMethod');
    const estimatedDate = this.getValue(data, 'estimatedDate');

    const templateData = {
      orderId,
      amount: this.formatCurrency(amount),
      refundMethod,
      estimatedDate: estimatedDate ? this.formatDate(new Date(estimatedDate)) : null,
    };

    return {
      type: this.getType(),
      title: 'Hoàn tiền thành công',
      body: `Đã hoàn ${this.formatCurrency(amount)} cho đơn hàng #${orderId} về tài khoản của bạn`,
      markdown: this.getMarkdown(templateData),
      data: {
        orderId,
        amount,
        refundMethod,
        estimatedDate,
      },
      icon: '/icons/payment-refunded.png',
      actionUrl: `/orders/${orderId}`,
    };
  }

  validateData(data: NotificationMessageData): boolean {
    return super.validateData(data) && !!data.orderId && !!data.amount;
  }
}
