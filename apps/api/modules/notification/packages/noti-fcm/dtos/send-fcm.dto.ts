import { Expose } from 'class-transformer';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class FcmNotificationDto {
  @Expose()
  @ApiProperty({
    description: 'Notification title',
    example: 'New Order',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @Expose()
  @ApiProperty({
    description: 'Notification body',
    example: 'You have a new order #ORD-001',
  })
  @IsString()
  @IsNotEmpty()
  body: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Image URL for notification',
    example: 'https://example.com/image.jpg',
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Icon URL',
    example: 'https://example.com/icon.png',
  })
  @IsString()
  @IsOptional()
  icon?: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Click action URL',
    example: '/orders/123',
  })
  @IsString()
  @IsOptional()
  clickAction?: string;
}

export class SendFcmDto {
  @Expose()
  @ApiPropertyOptional({
    description: 'Device token to send notification to',
    example: 'fGc1...xyz',
  })
  @IsString()
  @IsOptional()
  token?: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Topic name to send notification to',
    example: 'orders',
  })
  @IsString()
  @IsOptional()
  topic?: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Notification payload',
    type: FcmNotificationDto,
  })
  @IsObject()
  @IsOptional()
  notification?: FcmNotificationDto;

  @Expose()
  @ApiPropertyOptional({
    description: 'Custom data payload',
    example: { orderId: '123', type: 'order_update' },
  })
  @IsObject()
  @IsOptional()
  data?: Record<string, string>;
}
