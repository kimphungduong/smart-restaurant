export const NOTIFICATION_TYPES = {
  ORDER_UPDATES: 'orderUpdates',
  PROMOTIONS: 'promotions',
  MESSAGES: 'messages',
  REMINDERS: 'reminders',
  NEWSLETTER: 'newsletter',
} as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];

export const NOTIFICATION_CHANNELS = {
  IN_APP: 'inApp',
  EMAIL: 'email',
} as const;

export type NotificationChannel =
  (typeof NOTIFICATION_CHANNELS)[keyof typeof NOTIFICATION_CHANNELS];

// Default settings for each channel

export const DEFAULT_CHANNEL_SETTINGS: Record<NotificationChannel, Record<string, boolean>> = {
  [NOTIFICATION_CHANNELS.IN_APP]: {
    enabled: true,
    [NOTIFICATION_TYPES.ORDER_UPDATES]: true,
    [NOTIFICATION_TYPES.PROMOTIONS]: true,
    [NOTIFICATION_TYPES.MESSAGES]: true,
    [NOTIFICATION_TYPES.REMINDERS]: true,
  },
  [NOTIFICATION_CHANNELS.EMAIL]: {
    enabled: true,
    [NOTIFICATION_TYPES.ORDER_UPDATES]: true,
    [NOTIFICATION_TYPES.PROMOTIONS]: false,
    [NOTIFICATION_TYPES.MESSAGES]: true,
    [NOTIFICATION_TYPES.REMINDERS]: true,
    [NOTIFICATION_TYPES.NEWSLETTER]: false,
  },
};
