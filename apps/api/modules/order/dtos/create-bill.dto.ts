import { Expose } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateBillDto {
  @Expose()
  @IsNotEmpty()
  @IsUUID()
  orderId: string;

  @Expose()
  @IsOptional()
  @IsUUID()
  tableId?: string;

  @Expose()
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  subtotal: number;

  @Expose()
  @IsOptional()
  @IsNumber()
  @Min(0)
  tax?: number;

  @Expose()
  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  @Expose()
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPercentage?: number;

  @Expose()
  @IsOptional()
  @IsString()
  notes?: string;
}
