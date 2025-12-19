import { Expose } from 'class-transformer';
import { IsEnum, IsNotEmpty } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { TableStatus } from '../entities/table.entity';

export class UpdateTableStatusDto {
  @ApiProperty({
    description: 'New table status',
    enum: TableStatus,
    example: TableStatus.INACTIVE,
  })
  @IsEnum(TableStatus)
  @IsNotEmpty()
  @Expose()
  status: TableStatus;
}
