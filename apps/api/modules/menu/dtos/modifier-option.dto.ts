import { IsString, IsOptional, IsNumber, IsInt, IsEnum, Min, MinLength, MaxLength } from 'class-validator';
import { Expose } from 'class-transformer';
import { ModifierStatus } from '../entities/modifier-group.entity';

export class CreateModifierOptionDto {
  @Expose()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;

  @Expose()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  priceAdjustment?: number;

  @Expose()
  @IsOptional()
  @IsString()
  adjustmentType?: 'fixed' | 'percentage';

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @Expose()
  @IsOptional()
  @IsEnum(ModifierStatus)
  status?: ModifierStatus;
}

export class UpdateModifierOptionDto {
  @Expose()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name?: string;

  @Expose()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  priceAdjustment?: number;

  @Expose()
  @IsOptional()
  @IsString()
  adjustmentType?: 'fixed' | 'percentage';

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @Expose()
  @IsOptional()
  @IsEnum(ModifierStatus)
  status?: ModifierStatus;
}
