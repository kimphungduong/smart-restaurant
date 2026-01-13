import { Expose, Type } from 'class-transformer';

import type { NotificationMessageData, NotificationMessageType } from '../../noti-message';
import type { NotificationChannel } from '../entities/notification.entity';

export class NotificationResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  type: NotificationMessageType;

  @Expose()
  title: string;

  @Expose()
  body: string;

  @Expose()
  markdown?: string;

  @Expose()
  data?: NotificationMessageData;

  @Expose()
  icon?: string;

  @Expose()
  image?: string;

  @Expose()
  actionUrl?: string;

  @Expose()
  isRead: boolean;

  @Expose()
  @Type(() => Date)
  readAt?: Date;

  @Expose()
  channels: NotificationChannel[];

  @Expose()
  sentChannels: NotificationChannel[];

  @Expose()
  @Type(() => Date)
  createdAt: Date;

  @Expose()
  @Type(() => Date)
  updatedAt: Date;
}
