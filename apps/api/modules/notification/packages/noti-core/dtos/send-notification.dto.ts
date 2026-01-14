import { Expose, Type } from 'class-transformer';
import { IsArray, IsEnum, IsNotEmpty, IsObject, IsOptional, IsUUID } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import type { NotificationMessageData, NotificationMessageType } from '../../noti-message';
import { NotificationChannel } from '../entities/notification.entity';

export class SendNotificationDto {
  @Expose()
  @ApiProperty({
    description: 'User ID to send notification to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @Expose()
  @ApiProperty({
    description: 'Notification type',
    example: 'ORDER_CREATED',
  })
  @IsNotEmpty()
  type: NotificationMessageType;

  @Expose()
  @ApiProperty({
    description: 'Notification data',
    example: {
      orderId: 'ORD-12345',
      totalAmount: 250000,
    },
  })
  @IsObject()
  @IsNotEmpty()
  data: NotificationMessageData;

  @Expose()
  @ApiPropertyOptional({
    description: 'Specific channels to send notification through',
    enum: NotificationChannel,
    isArray: true,
    example: [NotificationChannel.SSE, NotificationChannel.FCM],
  })
  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  @IsOptional()
  channels?: NotificationChannel[];
}
