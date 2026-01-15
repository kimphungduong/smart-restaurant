import { Injectable } from '@nestjs/common';

import { EMAIL_TEMPLATES } from '../constants';
import { BaseEmailStrategy } from './base-email.strategy';

export interface PaymentReceiptEmailData {
  transactionId: string;
  customerName: string;
  amount: number;
  paymentMethod: string;
  paymentDate: Date | string;
  orderNumber?: string;
  [key: string]: any;
}

@Injectable()
export class PaymentReceiptEmailStrategy extends BaseEmailStrategy<PaymentReceiptEmailData> {
  getTemplateName(): string {
    return EMAIL_TEMPLATES.PAYMENT_RECEIPT;
  }

  getTemplate() {
    return {
      htmlPath: 'payment/payment-receipt.html.hbs',
      textPath: 'payment/payment-receipt.text.hbs',
    };
  }

  getSubject(data: PaymentReceiptEmailData): string {
    return `Payment Receipt #${data.transactionId} - Smart Restaurant`;
  }

  prepareData(data: PaymentReceiptEmailData): Record<string, any> {
    return {
      transactionId: data.transactionId,
      customerName: data.customerName,
      amount: data.amount,
      paymentMethod: data.paymentMethod,
      paymentDate: data.paymentDate,
      orderNumber: data.orderNumber,
      ...data,
    };
  }
}
