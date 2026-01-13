import { Injectable } from '@nestjs/common';

import type { NotiEmailService } from '../services/noti-email.service';

/**
 * Example service showing how to use the Email Notification Module
 */
@Injectable()
export class ExampleEmailUsageService {
  constructor(private readonly emailService: NotiEmailService) {}

  /**
   * Example 1: Send a simple welcome email
   */
  async sendWelcomeToNewUser(userEmail: string, userName: string) {
    return await this.emailService.sendWelcomeEmail(
      userEmail,
      userName,
      'https://example.com/activate/abc123',
    );
  }

  /**
   * Example 2: Send order confirmation
   */
  async notifyOrderConfirmation(orderData: {
    customerEmail: string;
    orderNumber: string;
    customerName: string;
    items: Array<{ name: string; quantity: number; price: number }>;
    totalAmount: number;
  }) {
    return await this.emailService.sendOrderConfirmationEmail(orderData.customerEmail, {
      orderNumber: orderData.orderNumber,
      customerName: orderData.customerName,
      items: orderData.items,
      totalAmount: orderData.totalAmount,
      orderDate: new Date(),
    });
  }

  /**
   * Example 3: Send password reset email
   */
  async sendPasswordResetLink(userEmail: string, userName: string, resetToken: string) {
    const resetLink = `https://example.com/reset-password?token=${resetToken}`;
    return await this.emailService.sendPasswordResetEmail(userEmail, userName, resetLink);
  }

  /**
   * Example 4: Send email verification
   */
  async sendVerificationEmail(userEmail: string, userName: string, verificationToken: string) {
    const verificationLink = `https://example.com/verify-email?token=${verificationToken}`;
    return await this.emailService.sendEmailVerification(userEmail, userName, verificationLink);
  }

  /**
   * Example 5: Send payment receipt
   */
  async sendPaymentConfirmation(paymentData: {
    customerEmail: string;
    customerName: string;
    transactionId: string;
    amount: number;
    paymentMethod: string;
  }) {
    return await this.emailService.sendPaymentReceipt(paymentData.customerEmail, {
      transactionId: paymentData.transactionId,
      customerName: paymentData.customerName,
      amount: paymentData.amount,
      paymentMethod: paymentData.paymentMethod,
      paymentDate: new Date(),
    });
  }

  /**
   * Example 6: Send custom email with template
   */
  async sendCustomTemplateEmail(to: string, templateName: string, data: Record<string, any>) {
    return await this.emailService.sendTemplateEmail(to, templateName, {
      ...data,
      year: new Date().getFullYear(),
    });
  }

  /**
   * Example 7: Send custom HTML email without template
   */
  async sendCustomHtmlEmail(to: string, subject: string, htmlContent: string) {
    return await this.emailService.sendEmail({
      to,
      subject,
      html: htmlContent,
      text: htmlContent.replace(/<[^>]*>/g, ''), // Simple HTML to text conversion
    });
  }

  /**
   * Example 8: Send email to multiple recipients
   */
  async sendBulkEmail(recipients: string[], templateName: string, data: Record<string, any>) {
    return await this.emailService.sendTemplateEmail(recipients, templateName, data);
  }

  /**
   * Example 9: Send email with CC and BCC
   */
  async sendEmailWithCopies(
    to: string,
    subject: string,
    templateName: string,
    data: Record<string, any>,
    cc?: string[],
    bcc?: string[],
  ) {
    return await this.emailService.sendEmail({
      to,
      subject,
      template: templateName,
      context: data,
      cc,
      bcc,
    });
  }
}
