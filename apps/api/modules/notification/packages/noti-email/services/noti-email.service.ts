import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

import { getConfig } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';

import { EMAIL_TEMPLATES } from '../constants';
import type { EmailOptions, SendEmailResult } from '../interfaces';
import { EmailTemplateService } from './email-template.service';

@Injectable()
export class NotiEmailService {
  private readonly logger = new Logger(NotiEmailService.name);
  private transporter: Transporter;
  private readonly defaultFrom: string;

  constructor(private readonly emailTemplateService: EmailTemplateService) {
    this.defaultFrom = getConfig('notification.email.from') || 'noreply@smartrestaurant.com';
    this.initializeTransporter();
  }

  /**
   * Initialize email transporter based on configuration
   */
  private initializeTransporter() {
    const emailConfig = getConfig('notification.email');

    if (emailConfig.service === 'smtp') {
      // SMTP configuration
      this.transporter = nodemailer.createTransport({
        host: emailConfig.smtp.host,
        port: emailConfig.smtp.port,
        secure: emailConfig.smtp.secure, // true for 465, false for other ports
        auth: {
          user: emailConfig.smtp.user,
          pass: emailConfig.smtp.pass,
        },
      });
    } else if (emailConfig.service === 'gmail') {
      // Gmail configuration
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: emailConfig.gmail.user,
          pass: emailConfig.gmail.pass,
        },
      });
    } else {
      // Development mode - log emails to console
      this.transporter = nodemailer.createTransport({
        streamTransport: true,
        newline: 'unix',
        buffer: true,
      });
      this.logger.warn('Email transporter set to development mode (console logging)');
    }

    // Verify connection
    this.verifyConnection();
  }

  /**
   * Verify email transporter connection
   */
  private async verifyConnection() {
    try {
      await this.transporter.verify();
      this.logger.log('Email transporter connection verified');
    } catch (error) {
      this.logger.error(`Email transporter verification failed: ${error.message}`);
    }
  }

  /**
   * Send email with or without template
   */
  async sendEmail(options: EmailOptions): Promise<SendEmailResult> {
    try {
      let html = options.html;
      let text = options.text;
      let subject = options.subject;

      // If template is specified, render it
      if (options.template && options.context) {
        html = await this.emailTemplateService.renderHtml(options.template, options.context);
        text =
          (await this.emailTemplateService.renderText(options.template, options.context)) || text;
        subject = this.emailTemplateService.renderSubject(options.template, options.context);
      }

      const mailOptions = {
        from: options.from || this.defaultFrom,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        cc: options.cc
          ? Array.isArray(options.cc)
            ? options.cc.join(', ')
            : options.cc
          : undefined,
        bcc: options.bcc
          ? Array.isArray(options.bcc)
            ? options.bcc.join(', ')
            : options.bcc
          : undefined,
        subject,
        html,
        text,
        attachments: options.attachments,
      };

      const info = await this.transporter.sendMail(mailOptions);

      this.logger.log(`Email sent successfully to ${mailOptions.to}: ${info.messageId}`);

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`, error.stack);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Send templated email
   */
  async sendTemplateEmail(
    to: string | string[],
    templateName: string,
    context: Record<string, any>,
    options?: Partial<EmailOptions>,
  ): Promise<SendEmailResult> {
    return this.sendEmail({
      to,
      subject: '', // Will be overridden by template
      template: templateName,
      context,
      ...options,
    });
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(
    to: string,
    userName: string,
    activationLink?: string,
  ): Promise<SendEmailResult> {
    return this.sendTemplateEmail(to, EMAIL_TEMPLATES.WELCOME, {
      userName,
      activationLink,
      year: new Date().getFullYear(),
    });
  }

  /**
   * Send order confirmation email
   */
  async sendOrderConfirmationEmail(
    to: string,
    orderData: {
      orderNumber: string;
      customerName: string;
      items: Array<{ name: string; quantity: number; price: number }>;
      totalAmount: number;
      orderDate: Date;
    },
  ): Promise<SendEmailResult> {
    return this.sendTemplateEmail(to, EMAIL_TEMPLATES.ORDER_CONFIRMATION, {
      ...orderData,
      year: new Date().getFullYear(),
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(
    to: string,
    userName: string,
    resetLink: string,
  ): Promise<SendEmailResult> {
    return this.sendTemplateEmail(to, EMAIL_TEMPLATES.PASSWORD_RESET, {
      userName,
      resetLink,
      expiryHours: 1,
      year: new Date().getFullYear(),
    });
  }

  /**
   * Send email verification
   */
  async sendEmailVerification(
    to: string,
    userName: string,
    verificationLink: string,
  ): Promise<SendEmailResult> {
    return this.sendTemplateEmail(to, EMAIL_TEMPLATES.EMAIL_VERIFICATION, {
      userName,
      verificationLink,
      year: new Date().getFullYear(),
    });
  }

  /**
   * Send payment receipt
   */
  async sendPaymentReceipt(
    to: string,
    receiptData: {
      transactionId: string;
      customerName: string;
      amount: number;
      paymentMethod: string;
      paymentDate: Date;
    },
  ): Promise<SendEmailResult> {
    return this.sendTemplateEmail(to, EMAIL_TEMPLATES.PAYMENT_RECEIPT, {
      ...receiptData,
      year: new Date().getFullYear(),
    });
  }
}
