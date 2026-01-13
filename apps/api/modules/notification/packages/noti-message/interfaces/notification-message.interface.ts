export enum NotificationMessageType {
  // Order related
  ORDER_CREATED = 'ORDER_CREATED',
  ORDER_CONFIRMED = 'ORDER_CONFIRMED',
  ORDER_PREPARING = 'ORDER_PREPARING',
  ORDER_READY = 'ORDER_READY',
  ORDER_DELIVERING = 'ORDER_DELIVERING',
  ORDER_COMPLETED = 'ORDER_COMPLETED',
  ORDER_CANCELLED = 'ORDER_CANCELLED',

  // Payment related
  PAYMENT_SUCCESS = 'PAYMENT_SUCCESS',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  PAYMENT_REFUNDED = 'PAYMENT_REFUNDED',

  // Promotion related
  PROMOTION_NEW = 'PROMOTION_NEW',
  PROMOTION_EXPIRING = 'PROMOTION_EXPIRING',

  // Message related
  MESSAGE_NEW = 'MESSAGE_NEW',
  MESSAGE_REPLY = 'MESSAGE_REPLY',

  // Reminder related
  REMINDER_BOOKING = 'REMINDER_BOOKING',
  REMINDER_FEEDBACK = 'REMINDER_FEEDBACK',

  // Newsletter
  NEWSLETTER_GENERAL = 'NEWSLETTER_GENERAL',

  // Admin custom notification
  ADMIN_CUSTOM = 'ADMIN_CUSTOM',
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
