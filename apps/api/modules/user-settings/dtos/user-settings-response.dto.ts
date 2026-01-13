import { Expose, Type } from 'class-transformer';

import { NotificationSettingsDto } from './notification-settings.dto';

export class UserSettingsResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  @Type(() => NotificationSettingsDto)
  notificationSettings: NotificationSettingsDto;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
