import { Expose, Type } from 'class-transformer';
import { IsObject, IsOptional, ValidateNested } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

import { NotificationSettingsDto } from './notification-settings.dto';

export class UpdateUserSettingsDto {
  @Expose()
  @ApiPropertyOptional({ description: 'Notification settings', type: NotificationSettingsDto })
  @ValidateNested()
  @Type(() => NotificationSettingsDto)
  @IsObject()
  @IsOptional()
  notificationSettings?: NotificationSettingsDto;
}
