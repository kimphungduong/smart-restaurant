import { Expose } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class ApplyDiscountDto {
  @Expose()
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @Expose()
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discountPercentage?: number;

  @Expose()
  @IsOptional()
  @IsString()
  reason?: string;
}
