import { Injectable } from '@nestjs/common';

import { EmailTemplateConfig, IEmailStrategy } from '../interfaces/email-strategy.interface';

/**
 * Base abstract class for email strategies
 * All email strategies should extend this class
 */
@Injectable()
export abstract class BaseEmailStrategy<TData = any> implements IEmailStrategy<TData> {
  /**
   * Get the email template name
   * Must be implemented by each strategy
   */
  abstract getTemplateName(): string;

  /**
   * Get the email template configuration (paths to html and text templates)
   * Must be implemented by each strategy
   */
  abstract getTemplate(): EmailTemplateConfig;

  /**
   * Get the email subject
   * Must be implemented by each strategy
   */
  abstract getSubject(data: TData): string;

  /**
   * Prepare/transform data for the template
   * Optional: override if you need to transform the data
   */
  prepareData?(data: TData): Record<string, any>;
}
