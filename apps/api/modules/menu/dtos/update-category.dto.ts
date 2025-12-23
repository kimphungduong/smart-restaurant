import { IsString, IsOptional, IsInt, IsEnum, MinLength, MaxLength, Min } from 'class-validator';
import { Expose } from 'class-transformer';
import { CategoryStatus } from '../entities/menu-category.entity';

export class UpdateCategoryDto {
  @Expose()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name?: string;

  @Expose()
  @IsOptional()
  @IsString()
  description?: string;

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @Expose()
  @IsOptional()
  @IsEnum(CategoryStatus)
  status?: CategoryStatus;
}
