import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class TestEmitRequestDTO {
  @ApiProperty({ example: 'topic:user-updates' })
  @IsString()
  @Expose()
  topic: string;
}
