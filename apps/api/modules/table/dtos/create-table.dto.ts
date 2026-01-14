import { Expose } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { TableStatus } from '../entities/table.entity';

export class CreateTableDto {
  @ApiProperty({
    description: 'Table number or name (must be unique)',
    example: 'A1',
  })
  @IsString()
  @IsNotEmpty()
  @Expose()
  tableNumber: string;

  @ApiProperty({
    description: 'Number of seats (1-20)',
    example: 4,
    minimum: 1,
    maximum: 20,
  })
  @IsInt()
  @Min(1)
  @Max(20)
  @Expose()
  capacity: number;

  @ApiProperty({
    description: 'Table location or zone',
    example: 'Indoor',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Expose()
  location?: string;

  @ApiProperty({
    description: 'Table description',
    example: 'Near window with garden view',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Expose()
  description?: string;

  @ApiProperty({
    description: 'Table status',
    enum: TableStatus,
    default: TableStatus.AVAILABLE,
    required: false,
  })
  @IsEnum(TableStatus)
  @IsOptional()
  @Expose()
  status?: TableStatus;
}
