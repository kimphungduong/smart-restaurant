import { Expose } from 'class-transformer';
import { IsObject, IsOptional } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class NotificationSettingsDto {
  @Expose()
  @ApiPropertyOptional({
    description: 'In-app notification settings (SSE, FCM)',
    example: {
      enabled: true,
      orderUpdates: true,
      promotions: true,
      messages: true,
      reminders: true,
    },
  })
  @IsObject()
  @IsOptional()
  inApp?: Record<string, boolean>;

  @Expose()
  @ApiPropertyOptional({
    description: 'Email notification settings',
    example: {
      enabled: true,
      orderUpdates: true,
      promotions: false,
      newsletter: false,
      reminders: true,
    },
  })
  @IsObject()
  @IsOptional()
  email?: Record<string, boolean>;
}
