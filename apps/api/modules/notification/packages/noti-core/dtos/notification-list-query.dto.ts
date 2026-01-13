import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

import type { NotificationMessageType } from '../../noti-message';

export class NotificationListQueryDto {
  @Expose()
  @ApiPropertyOptional({
    description: 'Page number',
    default: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @Expose()
  @ApiPropertyOptional({
    description: 'Items per page',
    default: 20,
    minimum: 1,
    maximum: 100,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 20;

  @Expose()
  @ApiPropertyOptional({
    description: 'Filter by read status',
    example: false,
  })
  @Type(() => Boolean)
  @IsBoolean()
  @IsOptional()
  isRead?: boolean;

  @Expose()
  @ApiPropertyOptional({
    description: 'Filter by notification type',
    example: 'ORDER_CREATED',
  })
  @IsOptional()
  type?: NotificationMessageType;
}
