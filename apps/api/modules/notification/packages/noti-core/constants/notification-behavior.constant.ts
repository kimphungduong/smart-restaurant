import { NotificationChannel } from '../entities/notification.entity';
import { NotificationTypeValue } from './notification-types.constant';

/**
 * Notification behavior configuration
 * Defines how each notification type should be handled
 */
export interface NotificationBehavior {
  /**
   * Force specific channels (override user settings)
   * Used for critical notifications that must be sent via specific channels
   * If null/undefined, use channels from user settings
   */
  forceChannels?: NotificationChannel[];

  /**
   * Description of the behavior (for documentation)
   */
  description?: string;
}

/**
 * Notification behavior map for each notification type
 * This defines the core behavior of notifications in the system
 */
export const NOTIFICATION_BEHAVIORS: Record<string, NotificationBehavior> = {
  // Authentication & User Management
  WELCOME: {
    description: 'Welcome notification for new users',
  },
  PASSWORD_RESET: {
    forceChannels: [NotificationChannel.EMAIL],
    description: 'Password reset OTP - email only',
  },
  PASSWORD_RESET_SUCCESS: {
    forceChannels: [NotificationChannel.EMAIL],
    description: 'Password reset success with new password - email only',
  },
  ADMIN_CUSTOM: {
    description: 'Custom admin notification',
  },

  // Order notifications
  ORDER_CREATED: {
    description: 'Order creation notification',
  },
  ORDER_CONFIRMED: {
    description: 'Order confirmation',
  },
  ORDER_PREPARING: {
    description: 'Order preparation status',
  },
  ORDER_READY: {
    description: 'Order ready for pickup/serving',
  },
  ORDER_COMPLETED: {
    description: 'Order completed',
  },
  ORDER_CANCELLED: {
    description: 'Order cancellation',
  },

  // Payment notifications
  PAYMENT_SUCCESS: {
    description: 'Payment success confirmation',
  },
  PAYMENT_FAILED: {
    description: 'Payment failure alert',
  },
  PAYMENT_REFUNDED: {
    description: 'Payment refund notification',
  },

  // Promotion notifications
  PROMOTION_NEW: {
    description: 'New promotion announcement',
  },
  PROMOTION_EXPIRING: {
    description: 'Promotion expiring reminder',
  },

  // Message notifications
  MESSAGE_NEW: {
    description: 'New message received',
  },
  MESSAGE_REPLY: {
    description: 'Message reply received',
  },

  // Reminder notifications
  REMINDER_BOOKING: {
    description: 'Booking reminder',
  },
  REMINDER_FEEDBACK: {
    description: 'Feedback reminder',
  },

  // Newsletter
  NEWSLETTER_GENERAL: {
    description: 'General newsletter',
  },

  EMAIL_VERIFICATION: {
    forceChannels: [NotificationChannel.EMAIL],
    description: 'Email verification - email only',
  },
};

/**
 * Get notification behavior for a specific type
 */
export function getNotificationBehavior(type: NotificationTypeValue): NotificationBehavior {
  return NOTIFICATION_BEHAVIORS[type];
}

/**
 * Get forced channels for notification type (if any)
 * Returns null if should use user settings
 */
export function getForcedChannels(type: NotificationTypeValue): NotificationChannel[] | null {
  return NOTIFICATION_BEHAVIORS[type]?.forceChannels ?? null;
}
