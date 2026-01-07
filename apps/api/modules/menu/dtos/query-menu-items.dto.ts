import { IsOptional, IsString, IsEnum, IsUUID, IsInt, Min } from 'class-validator';
import { Type, Expose } from 'class-transformer';
import { MenuItemStatus } from '../entities/menu-item.entity';

export class QueryMenuItemsDto {
  @Expose()
  @IsOptional()
  @IsString()
  search?: string;

  @Expose()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @Expose()
  @IsOptional()
  @IsEnum(MenuItemStatus)
  status?: MenuItemStatus;

  @Expose()
  @IsOptional()
  @IsString()
  sortBy?: 'createdAt' | 'price' | 'name';

  @Expose()
  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC';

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
  limit?: number = 10;

  @Expose()
  @IsOptional()
  @Type(() => Boolean)
  isFeatured?: boolean;
}
