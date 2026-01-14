import * as fs from 'fs/promises';
import Handlebars from 'handlebars';
import * as path from 'path';

import { Injectable, Logger } from '@nestjs/common';

import { EMAIL_TEMPLATES } from '../constants';
import type { EmailTemplate } from '../interfaces';

@Injectable()
export class EmailTemplateService {
  private readonly logger = new Logger(EmailTemplateService.name);
  private readonly templateCache = new Map<string, Handlebars.TemplateDelegate>();
  private readonly templatesPath: string;

  constructor() {
    this.templatesPath = path.join(__dirname, '..', 'templates');
    this.registerHelpers();
  }

  /**
   * Register custom Handlebars helpers
   */
  private registerHelpers() {
    // Helper for formatting dates
    Handlebars.registerHelper('formatDate', (date: Date, format: string = 'DD/MM/YYYY') => {
      if (!date) return '';
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');

      return format
        .replace('DD', day)
        .replace('MM', month)
        .replace('YYYY', String(year))
        .replace('HH', hours)
        .replace('mm', minutes);
    });

    // Helper for currency formatting
    Handlebars.registerHelper('formatCurrency', (amount: number, currency: string = 'VND') => {
      if (!amount && amount !== 0) return '';
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency,
      }).format(amount);
    });

    // Helper for conditional comparison
    Handlebars.registerHelper('ifEquals', function (arg1, arg2, options) {
      return arg1 == arg2 ? options.fn(this) : options.inverse(this);
    });

    // Helper for URL joining
    Handlebars.registerHelper('joinUrl', (...args) => {
      const parts = args.slice(0, -1); // Remove options object
      return parts.filter(Boolean).join('/');
    });
  }

  /**
   * Get available email templates
   */
  getAvailableTemplates(): EmailTemplate[] {
    return [
      {
        name: EMAIL_TEMPLATES.WELCOME,
        subject: 'Welcome to Smart Restaurant',
        htmlPath: 'welcome/welcome.html.hbs',
        textPath: 'welcome/welcome.text.hbs',
      },
      {
        name: EMAIL_TEMPLATES.ORDER_CONFIRMATION,
        subject: 'Order Confirmation - {{orderNumber}}',
        htmlPath: 'order/order-confirmation.html.hbs',
        textPath: 'order/order-confirmation.text.hbs',
      },
      {
        name: EMAIL_TEMPLATES.PASSWORD_RESET,
        subject: 'Password Reset Request',
        htmlPath: 'auth/password-reset.html.hbs',
        textPath: 'auth/password-reset.text.hbs',
      },
      {
        name: EMAIL_TEMPLATES.EMAIL_VERIFICATION,
        subject: 'Verify Your Email Address',
        htmlPath: 'auth/email-verification.html.hbs',
        textPath: 'auth/email-verification.text.hbs',
      },
      {
        name: EMAIL_TEMPLATES.PAYMENT_RECEIPT,
        subject: 'Payment Receipt - {{transactionId}}',
        htmlPath: 'payment/payment-receipt.html.hbs',
        textPath: 'payment/payment-receipt.text.hbs',
      },
    ];
  }

  /**
   * Compile and cache a template
   */
  private async compileTemplate(templatePath: string): Promise<Handlebars.TemplateDelegate> {
    // Check cache first
    if (this.templateCache.has(templatePath)) {
      return this.templateCache.get(templatePath)!;
    }

    try {
      const fullPath = path.join(this.templatesPath, templatePath);
      const templateContent = await fs.readFile(fullPath, 'utf-8');
      const compiled = Handlebars.compile(templateContent);

      // Cache the compiled template
      this.templateCache.set(templatePath, compiled);

      return compiled;
    } catch (error) {
      this.logger.error(`Failed to compile template ${templatePath}: ${error.message}`);
      throw new Error(`Template not found: ${templatePath}`);
    }
  }

  /**
   * Render HTML template with context
   */
  async renderHtml(templateName: string, context: Record<string, any>): Promise<string> {
    const template = this.getAvailableTemplates().find(t => t.name === templateName);
    if (!template) {
      throw new Error(`Template not found: ${templateName}`);
    }

    const compiled = await this.compileTemplate(template.htmlPath);
    return compiled(context);
  }

  /**
   * Render text template with context
   */
  async renderText(templateName: string, context: Record<string, any>): Promise<string | null> {
    const template = this.getAvailableTemplates().find(t => t.name === templateName);
    if (!template || !template.textPath) {
      return null;
    }

    try {
      const compiled = await this.compileTemplate(template.textPath);
      return compiled(context);
    } catch (_error) {
      this.logger.warn(`Text template not found for ${templateName}, skipping`);
      return null;
    }
  }

  /**
   * Render subject with context
   */
  renderSubject(templateName: string, context: Record<string, any>): string {
    const template = this.getAvailableTemplates().find(t => t.name === templateName);
    if (!template) {
      throw new Error(`Template not found: ${templateName}`);
    }

    const compiled = Handlebars.compile(template.subject);
    return compiled(context);
  }

  /**
   * Clear template cache
   */
  clearCache() {
    this.templateCache.clear();
    this.logger.log('Template cache cleared');
  }
}
