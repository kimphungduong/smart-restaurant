import { Expose } from 'class-transformer';

import type { NotificationMessageData } from '../interfaces';
import { NotificationMessageType } from '../interfaces';

export class NotificationMessageResponseDto {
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
}
