import * as fs from 'fs';
import Handlebars from 'handlebars';
import * as path from 'path';

import { Injectable, Logger } from '@nestjs/common';

import type { NotificationMessageData, NotificationMessageType } from '../interfaces';

@Injectable()
export class MarkdownTemplateService {
  private readonly logger = new Logger(MarkdownTemplateService.name);
  private readonly templatesDir: string;
  private readonly templateCache = new Map<string, Handlebars.TemplateDelegate>();

  constructor() {
    this.templatesDir = path.join(__dirname, '..', 'templates');
    this.registerHelpers();
  }

  /**
   * Register custom Handlebars helpers
   */
  private registerHelpers(): void {
    // Helper for formatting currency
    Handlebars.registerHelper('formatCurrency', (value: number) => {
      if (!value) return '0 ₫';
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
      }).format(value);
    });

    // Helper for formatting date
    Handlebars.registerHelper('formatDate', (date: Date | string) => {
      if (!date) return '';
      const d = typeof date === 'string' ? new Date(date) : date;
      return new Intl.DateTimeFormat('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(d);
    });

    // Helper for calculating item total
    Handlebars.registerHelper('itemTotal', function (this: any) {
      if (!this.price || !this.quantity) return '';
      const total = this.price * this.quantity;
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
      }).format(total);
    });
  }

  /**
   * Get template name from notification type
   */
  private getTemplateName(type: NotificationMessageType): string {
    // Convert NOTIFICATION_TYPE to kebab-case
    return type.toLowerCase().replace(/_/g, '-');
  }

  /**
   * Load template from file system
   */
  private loadTemplate(templateName: string): Handlebars.TemplateDelegate {
    // Check cache first
    if (this.templateCache.has(templateName)) {
      return this.templateCache.get(templateName)!;
    }

    const templatePath = path.join(this.templatesDir, `${templateName}.hbs`);

    try {
      const templateContent = fs.readFileSync(templatePath, 'utf-8');
      const compiled = Handlebars.compile(templateContent);

      // Cache the compiled template
      this.templateCache.set(templateName, compiled);

      this.logger.log(`Loaded template: ${templateName}`);
      return compiled;
    } catch (error) {
      this.logger.error(`Failed to load template ${templateName}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Render markdown from template
   */
  render(type: NotificationMessageType, data: NotificationMessageData): string {
    const templateName = this.getTemplateName(type);

    try {
      const template = this.loadTemplate(templateName);
      return template(data);
    } catch (error) {
      this.logger.error(`Failed to render template for type ${type}: ${error.message}`);
      // Return a fallback markdown
      return `# Thông báo\n\n${JSON.stringify(data, null, 2)}`;
    }
  }

  /**
   * Clear template cache (useful for development)
   */
  clearCache(): void {
    this.templateCache.clear();
    this.logger.log('Template cache cleared');
  }
}
