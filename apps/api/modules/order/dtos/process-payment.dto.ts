import { Expose } from 'class-transformer';
import { IsEnum, IsNotEmpty } from 'class-validator';

import { PaymentMethod } from '../entities/bill.entity';

export class ProcessPaymentDto {
  @Expose()
  @IsNotEmpty()
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;
}
