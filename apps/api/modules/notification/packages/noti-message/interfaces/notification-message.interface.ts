export enum NotificationMessageType {
  // Authentication & User Management
  WELCOME = 'WELCOME',
  PASSWORD_RESET = 'PASSWORD_RESET',
  ADMIN_CUSTOM = 'ADMIN_CUSTOM',

  ORDER_READY = 'ORDER_READY',
  ORDER_CREATED = 'ORDER_CREATED',
  ORDER_PREPARING = 'ORDER_PREPARING',
  ORDER_CONFIRMED = 'ORDER_CONFIRMED',
  ORDER_COMPLETED = 'ORDER_COMPLETED',
  ORDER_CANCELLED = 'ORDER_CANCELLED',

  PROMOTION_NEW = 'PROMOTION_NEW',
  PROMOTION_EXPIRING = 'PROMOTION_EXPIRING',

  NEWSLETTER_GENERAL = 'NEWSLETTER_GENERAL',
  REMINDER_FEEDBACK = 'REMINDER_FEEDBACK',
  REMINDER_BOOKING = 'REMINDER_BOOKING',

  PAYMENT_REFUNDED = 'PAYMENT_REFUNDED',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  PAYMENT_SUCCESS = 'PAYMENT_SUCCESS',

  MESSAGE_NEW = 'MESSAGE_NEW',
  MESSAGE_REPLY = 'MESSAGE_REPLY',
}

export interface NotificationMessageData {
  [key: string]: any;
}

export interface NotificationMessage {
  type: NotificationMessageType;
  title: string;
  body: string;
  markdown?: string; // Rich content in markdown format for detail view
  data?: NotificationMessageData;
  icon?: string;
  image?: string;
  actionUrl?: string;
}

export interface INotificationStrategy {
  /**
   * Get notification message type this strategy handles
   */
  getType(): NotificationMessageType;

  /**
   * Create notification message from data
   */
  createMessage(data: NotificationMessageData): NotificationMessage;

  /**
   * Validate if data is valid for this strategy
   */
  validateData(data: NotificationMessageData): boolean;
}
