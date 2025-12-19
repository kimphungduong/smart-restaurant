import { ApiProperty } from '@nestjs/swagger';

import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

import { TableStatus } from '../entities/table.entity';

export class CreateTableDto {
  @ApiProperty({
    description: 'Table number or name (must be unique)',
    example: 'A1',
  })
  @IsString()
  @IsNotEmpty()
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
  capacity: number;

  @ApiProperty({
    description: 'Table location or zone',
    example: 'Indoor',
    required: false,
  })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({
    description: 'Table description',
    example: 'Near window with garden view',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Table status',
    enum: TableStatus,
    default: TableStatus.ACTIVE,
    required: false,
  })
  @IsEnum(TableStatus)
  @IsOptional()
  status?: TableStatus;
}
