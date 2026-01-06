import { Expose } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';

import { OrderStatus } from '../entities/order.entity';

export class UpdateOrderStatusDto {
  @Expose()
  @IsEnum(OrderStatus)
  status: OrderStatus;

  @Expose()
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
