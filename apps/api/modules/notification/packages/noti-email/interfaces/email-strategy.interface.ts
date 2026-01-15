/**
 * Email template configuration
 */
export interface EmailTemplateConfig {
  htmlPath: string;
  textPath: string;
}

/**
 * Base interface for email strategies
 * Each email type should implement this interface
 */
export interface IEmailStrategy<TData = any> {
  /**
   * Get the email template name
   */
  getTemplateName(): string;

  /**
   * Get the email template configuration (paths to html and text templates)
   */
  getTemplate(): EmailTemplateConfig;

  /**
   * Get the email subject
   */
  getSubject(data: TData): string;

  /**
   * Prepare/transform data for the template
   * Optional: override if you need to transform the data
   */
  prepareData?(data: TData): Record<string, any>;
}
