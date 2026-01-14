import { Expose } from 'class-transformer';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class SubscribeToTopicDto {
  @Expose()
  @ApiProperty({
    description: 'Device tokens to subscribe',
    example: ['token1', 'token2'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  tokens: string[];

  @Expose()
  @ApiProperty({
    description: 'Topic name',
    example: 'orders',
  })
  @IsString()
  @IsNotEmpty()
  topic: string;
}

export class UnsubscribeFromTopicDto {
  @Expose()
  @ApiProperty({
    description: 'Device tokens to unsubscribe',
    example: ['token1', 'token2'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  tokens: string[];

  @Expose()
  @ApiProperty({
    description: 'Topic name',
    example: 'orders',
  })
  @IsString()
  @IsNotEmpty()
  topic: string;
}
