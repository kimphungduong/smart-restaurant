/**
 * Notification Types
 * Defines all supported notification types in the system
 * Other modules should import from here to send notifications
 */
export const NOTIFICATION_TYPE = {
  // Authentication & User Management
  WELCOME: 'WELCOME',
  PASSWORD_RESET: 'PASSWORD_RESET',
  ADMIN_CUSTOM: 'ADMIN_CUSTOM',

  // Order Notifications
  ORDER_CREATED: 'ORDER_CREATED',
  ORDER_CONFIRMED: 'ORDER_CONFIRMED',
  ORDER_PREPARING: 'ORDER_PREPARING',
  ORDER_READY: 'ORDER_READY',
  ORDER_COMPLETED: 'ORDER_COMPLETED',
  ORDER_CANCELLED: 'ORDER_CANCELLED',

  // Payment Notifications
  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  PAYMENT_REFUNDED: 'PAYMENT_REFUNDED',

  // Promotion Notifications
  PROMOTION_NEW: 'PROMOTION_NEW',
  PROMOTION_EXPIRING: 'PROMOTION_EXPIRING',

  // Message Notifications
  MESSAGE_NEW: 'MESSAGE_NEW',
  MESSAGE_REPLY: 'MESSAGE_REPLY',

  // Reminder Notifications
  REMINDER_BOOKING: 'REMINDER_BOOKING',
  REMINDER_FEEDBACK: 'REMINDER_FEEDBACK',

  // Newsletter
  NEWSLETTER_GENERAL: 'NEWSLETTER_GENERAL',

  EMAIL_VERIFICATION: 'EMAIL_VERIFICATION',
} as const;

export type NotificationTypeValue = (typeof NOTIFICATION_TYPE)[keyof typeof NOTIFICATION_TYPE];
