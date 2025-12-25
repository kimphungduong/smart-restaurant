import { IsString, IsOptional, IsNumber, IsInt, IsEnum, IsBoolean, IsUUID, MinLength, MaxLength, Min, Max } from 'class-validator';
import { Expose } from 'class-transformer';
import { MenuItemStatus } from '../entities/menu-item.entity';

export class UpdateMenuItemDto {
  @Expose()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name?: string;

  @Expose()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @Expose()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(999999)
  price?: number;

  @Expose()
  @IsOptional()
  @IsString()
  description?: string;

  @Expose()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(240)
  prepTimeMinutes?: number;

  @Expose()
  @IsOptional()
  @IsEnum(MenuItemStatus)
  status?: MenuItemStatus;

  @Expose()
  @IsOptional()
  @IsBoolean()
  isChefRecommended?: boolean;
}
