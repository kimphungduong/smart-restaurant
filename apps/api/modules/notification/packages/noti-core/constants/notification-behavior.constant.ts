import { NotificationMessageType } from '../../noti-message';
import { NotificationChannel } from '../entities/notification.entity';

/**
 * Notification behavior configuration
 * Defines how each notification type should be handled
 */
export interface NotificationBehavior {
  /**
   * Whether to persist this notification to database
   * False for transient notifications like password reset, email verification
   */
  persistToDatabase: boolean;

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
export const NOTIFICATION_BEHAVIORS: Record<NotificationMessageType, NotificationBehavior> = {
  // Authentication & User Management
  [NotificationMessageType.WELCOME]: {
    persistToDatabase: true,
    description: 'Welcome notification for new users - saved to history',
  },
  [NotificationMessageType.PASSWORD_RESET]: {
    persistToDatabase: false,
    forceChannels: [NotificationChannel.EMAIL],
    description: 'Password reset notification - transient, email only, not saved to history',
  },
  [NotificationMessageType.ADMIN_CUSTOM]: {
    persistToDatabase: true,
    description: 'Custom admin notification',
  },

  // Order notifications
  [NotificationMessageType.ORDER_CREATED]: {
    persistToDatabase: true,
    description: 'Order creation notification',
  },
  [NotificationMessageType.ORDER_CONFIRMED]: {
    persistToDatabase: true,
    description: 'Order confirmation',
  },
  [NotificationMessageType.ORDER_PREPARING]: {
    persistToDatabase: true,
    description: 'Order preparation status',
  },
  [NotificationMessageType.ORDER_READY]: {
    persistToDatabase: true,
    description: 'Order ready for pickup/serving',
  },
  [NotificationMessageType.ORDER_COMPLETED]: {
    persistToDatabase: true,
    description: 'Order completed',
  },
  [NotificationMessageType.ORDER_CANCELLED]: {
    persistToDatabase: true,
    description: 'Order cancellation',
  },

  // Payment notifications
  [NotificationMessageType.PAYMENT_SUCCESS]: {
    persistToDatabase: true,
    description: 'Payment success confirmation',
  },
  [NotificationMessageType.PAYMENT_FAILED]: {
    persistToDatabase: true,
    description: 'Payment failure alert',
  },
  [NotificationMessageType.PAYMENT_REFUNDED]: {
    persistToDatabase: true,
    description: 'Payment refund notification',
  },

  // Promotion notifications
  [NotificationMessageType.PROMOTION_NEW]: {
    persistToDatabase: true,
    description: 'New promotion announcement',
  },
  [NotificationMessageType.PROMOTION_EXPIRING]: {
    persistToDatabase: true,
    description: 'Promotion expiring reminder',
  },

  // Message notifications
  [NotificationMessageType.MESSAGE_NEW]: {
    persistToDatabase: true,
    description: 'New message received',
  },
  [NotificationMessageType.MESSAGE_REPLY]: {
    persistToDatabase: true,
    description: 'Message reply received',
  },

  // Reminder notifications
  [NotificationMessageType.REMINDER_BOOKING]: {
    persistToDatabase: true,
    description: 'Booking reminder',
  },
  [NotificationMessageType.REMINDER_FEEDBACK]: {
    persistToDatabase: true,
    description: 'Feedback reminder',
  },

  // Newsletter
  [NotificationMessageType.NEWSLETTER_GENERAL]: {
    persistToDatabase: true,
    description: 'General newsletter',
  },
};

/**
 * Get notification behavior for a specific type
 */
export function getNotificationBehavior(type: NotificationMessageType): NotificationBehavior {
  return NOTIFICATION_BEHAVIORS[type];
}

/**
 * Check if notification should be persisted to database
 */
export function shouldPersistNotification(type: NotificationMessageType): boolean {
  return NOTIFICATION_BEHAVIORS[type]?.persistToDatabase ?? true;
}

/**
 * Get forced channels for notification type (if any)
 * Returns null if should use user settings
 */
export function getForcedChannels(type: NotificationMessageType): NotificationChannel[] | null {
  return NOTIFICATION_BEHAVIORS[type]?.forceChannels ?? null;
}
