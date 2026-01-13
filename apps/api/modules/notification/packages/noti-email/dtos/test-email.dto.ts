import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TestEmailDto {
  @ApiProperty({
    description: 'Recipient email address',
    example: 'test@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  @Expose()
  to: string;

  @ApiProperty({
    description: 'Template name to test',
    example: 'welcome',
  })
  @IsString()
  @IsNotEmpty()
  @Expose()
  template: string;

  @ApiPropertyOptional({
    description: 'Test data for template',
    example: { userName: 'Test User' },
  })
  @IsObject()
  @IsOptional()
  @Expose()
  context?: Record<string, any>;
}
