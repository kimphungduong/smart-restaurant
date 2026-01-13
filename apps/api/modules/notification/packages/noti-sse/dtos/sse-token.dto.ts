import { IsArray, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class SseTokenResponseDto {
  @ApiProperty({
    description: 'SSE subscription token to use in query parameters',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  token: string;

  @ApiProperty({
    description: 'Token expiration time in seconds',
    example: 3600,
  })
  expiresIn: number;

  @ApiProperty({
    description: 'List of allowed topics for this token',
    example: ['user-updates', 'system-alerts'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  allowedTopics: string[];
}
