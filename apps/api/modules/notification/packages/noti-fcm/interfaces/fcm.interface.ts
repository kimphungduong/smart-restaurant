export interface FcmNotificationPayload {
  title: string;
  body: string;
  imageUrl?: string;
  icon?: string;
  clickAction?: string;
  sound?: string;
  badge?: string;
}

export interface FcmDataPayload {
  [key: string]: string;
}

export interface FcmOptions {
  // Target
  token?: string; // Specific device token
  tokens?: string[]; // Multiple device tokens
  topic?: string; // Topic name
  condition?: string; // Boolean condition for topics

  // Notification
  notification?: FcmNotificationPayload;

  // Data
  data?: FcmDataPayload;

  // Android specific
  android?: {
    priority?: 'high' | 'normal';
    ttl?: number; // Time to live in milliseconds
    collapseKey?: string;
    restrictedPackageName?: string;
  };

  // iOS specific (APNS)
  apns?: {
    badge?: number;
    sound?: string;
    category?: string;
    threadId?: string;
  };

  // Web specific
  webpush?: {
    link?: string;
    badge?: string;
    icon?: string;
    image?: string;
  };
}

export interface SendFcmResult {
  success: boolean;
  messageId?: string;
  successCount?: number;
  failureCount?: number;
  error?: string;
}

export interface FcmTopicManagementResult {
  success: boolean;
  successCount: number;
  failureCount: number;
  errors?: Array<{ index: number; error: string }>;
}
