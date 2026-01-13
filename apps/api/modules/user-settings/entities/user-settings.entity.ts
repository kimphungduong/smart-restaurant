import { Column, Entity } from 'typeorm';

import { BaseEntity } from '@app/common';

export interface NotificationSettings {
  // Dynamic structure: each channel contains enabled flag and preferences
  inApp?: Record<string, boolean>;
  email?: Record<string, boolean>;
}

@Entity('user_settings')
export class UserSettingsEntity extends BaseEntity {
  @Column({ name: 'user_id', unique: true, type: 'uuid' })
  userId: string;

  @Column({ name: 'notification_settings', type: 'jsonb', nullable: true })
  notificationSettings: NotificationSettings;
}
