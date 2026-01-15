import { Injectable } from '@nestjs/common';

import { EMAIL_TEMPLATES } from '../constants';
import { BaseEmailStrategy } from './base-email.strategy';

export interface OrderConfirmationEmailData {
  orderNumber: string;
  customerName: string;
  orderItems: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  orderDate: Date | string;
  [key: string]: any;
}

@Injectable()
export class OrderConfirmationEmailStrategy extends BaseEmailStrategy<OrderConfirmationEmailData> {
  getTemplateName(): string {
    return EMAIL_TEMPLATES.ORDER_CONFIRMATION;
  }

  getTemplate() {
    return {
      htmlPath: 'order/order-confirmation.html.hbs',
      textPath: 'order/order-confirmation.text.hbs',
    };
  }

  getSubject(data: OrderConfirmationEmailData): string {
    return `Order Confirmation #${data.orderNumber} - Smart Restaurant`;
  }

  prepareData(data: OrderConfirmationEmailData): Record<string, any> {
    return {
      orderNumber: data.orderNumber,
      customerName: data.customerName,
      orderItems: data.orderItems,
      totalAmount: data.totalAmount,
      orderDate: data.orderDate,
      ...data,
    };
  }
}
