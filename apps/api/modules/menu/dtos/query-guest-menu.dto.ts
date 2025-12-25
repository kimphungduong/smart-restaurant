import { IsOptional, IsString, IsBoolean, IsInt, IsEnum, Min, Max } from 'class-validator';
import { Expose, Type, Transform } from 'class-transformer';

export class QueryGuestMenuDto {
  @Expose()
  @IsOptional()
  @IsString()
  q?: string; // search by item name

  @Expose()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @Expose()
  @IsOptional()
  @IsString()
  sort?: 'popularity' | 'price_asc' | 'price_desc' | 'name';

  @Expose()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  chefRecommended?: boolean;

  @Expose()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @Expose()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}
