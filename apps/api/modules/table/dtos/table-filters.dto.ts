import { Expose } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { TableStatus } from '../entities/table.entity';

export class TableFiltersDto {
  @ApiProperty({
    description: 'Filter by table status',
    enum: TableStatus,
    required: false,
  })
  @IsEnum(TableStatus)
  @IsOptional()
  @Expose()
  status?: TableStatus;

  @ApiProperty({
    description: 'Filter by location/zone',
    example: 'Indoor',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Expose()
  location?: string;

  @ApiProperty({
    description: 'Sort by field',
    enum: ['tableNumber', 'capacity', 'createdAt'],
    default: 'tableNumber',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Expose()
  sortBy?: 'tableNumber' | 'capacity' | 'createdAt';

  @ApiProperty({
    description: 'Sort order',
    enum: ['ASC', 'DESC'],
    default: 'ASC',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Expose()
  sortOrder?: 'ASC' | 'DESC';
}
