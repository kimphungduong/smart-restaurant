import { Expose } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsObject } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import type { NotificationMessageData } from '../interfaces';
import { NotificationMessageType } from '../interfaces';

export class CreateNotificationMessageDto {
  @Expose()
  @ApiProperty({
    description: 'Notification message type',
    enum: NotificationMessageType,
    example: NotificationMessageType.ORDER_CREATED,
  })
  @IsEnum(NotificationMessageType)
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
}
