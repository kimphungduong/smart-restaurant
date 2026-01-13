import { Column, Entity, Index } from 'typeorm';

import { BaseEntity } from '@app/common';

import type { NotificationMessageData, NotificationMessageType } from '../../noti-message';

export enum NotificationChannel {
  SSE = 'sse',
  FCM = 'fcm',
  EMAIL = 'email',
}

@Entity('notifications')
@Index(['userId', 'isRead'])
@Index(['userId', 'createdAt'])
export class NotificationEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'varchar', length: 100 })
  type: NotificationMessageType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'text', nullable: true })
  markdown?: string;

  @Column({ type: 'jsonb', nullable: true })
  data?: NotificationMessageData;

  @Column({ type: 'varchar', length: 255, nullable: true })
  icon?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  image?: string;

  @Column({ type: 'varchar', length: 500, nullable: true, name: 'action_url' })
  actionUrl?: string;

  @Column({ type: 'boolean', default: false, name: 'is_read' })
  isRead: boolean;

  @Column({ type: 'timestamp', nullable: true, name: 'read_at' })
  readAt?: Date;

  @Column({ type: 'simple-array', default: '' })
  channels: NotificationChannel[];

  @Column({ type: 'simple-array', default: '', name: 'sent_channels' })
  sentChannels: NotificationChannel[];
}
