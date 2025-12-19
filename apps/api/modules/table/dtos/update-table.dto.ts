import { Expose } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { TableStatus } from '../entities/table.entity';

export class UpdateTableDto {
  @ApiProperty({
    description: 'Table number or name',
    example: 'A1',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Expose()
  tableNumber?: string;

  @ApiProperty({
    description: 'Number of seats (1-20)',
    example: 4,
    minimum: 1,
    maximum: 20,
    required: false,
  })
  @IsInt()
  @Min(1)
  @Max(20)
  @IsOptional()
  @Expose()
  capacity?: number;

  @ApiProperty({
    description: 'Table location or zone',
    example: 'Outdoor',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Expose()
  location?: string;

  @ApiProperty({
    description: 'Table description',
    example: 'VIP section',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Expose()
  description?: string;

  @ApiProperty({
    description: 'Table status',
    enum: TableStatus,
    required: false,
  })
  @IsEnum(TableStatus)
  @IsOptional()
  @Expose()
  status?: TableStatus;
}
