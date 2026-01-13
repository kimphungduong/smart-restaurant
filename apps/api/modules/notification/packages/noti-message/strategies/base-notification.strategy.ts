import type {
  INotificationStrategy,
  NotificationMessage,
  NotificationMessageData,
  NotificationMessageType,
} from '../interfaces';
import type { MarkdownTemplateService } from '../services';

export abstract class BaseNotificationStrategy implements INotificationStrategy {
  protected markdownTemplateService?: MarkdownTemplateService;

  /**
   * Set markdown template service (injected by strategies)
   */
  setMarkdownTemplateService(service: MarkdownTemplateService): void {
    this.markdownTemplateService = service;
  }

  abstract getType(): NotificationMessageType;

  abstract createMessage(data: NotificationMessageData): NotificationMessage;

  validateData(data: NotificationMessageData): boolean {
    return data !== null && data !== undefined && typeof data === 'object';
  }

  /**
   * Get markdown content from template
   */
  protected getMarkdown(data: NotificationMessageData): string {
    if (!this.markdownTemplateService) {
      return '';
    }
    return this.markdownTemplateService.render(this.getType(), data);
  }

  /**
   * Helper to safely get value from data with fallback
   */
  protected getValue(data: NotificationMessageData, key: string, fallback: any = ''): any {
    return data[key] !== undefined ? data[key] : fallback;
  }

  /**
   * Helper to format currency
   */
  protected formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  }

  /**
   * Helper to format date
   */
  protected formatDate(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(dateObj);
  }
}
