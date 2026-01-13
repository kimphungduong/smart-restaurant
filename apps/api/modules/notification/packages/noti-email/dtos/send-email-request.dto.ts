import { Expose } from 'class-transformer';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendEmailDto {
  @Expose()
  @ApiProperty({
    description: 'Recipient email address(es)',
    example: 'user@example.com',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
  })
  @IsNotEmpty()
  to: string | string[];

  @ApiProperty({
    description: 'Email subject',
    example: 'Welcome to Smart Restaurant',
  })
  @IsString()
  @IsNotEmpty()
  @Expose()
  subject: string;

  @ApiPropertyOptional({
    description: 'Template name to use',
    example: 'welcome',
  })
  @IsString()
  @IsOptional()
  @Expose()
  template?: string;

  @ApiPropertyOptional({
    description: 'Template context data',
    example: { userName: 'John Doe', activationLink: 'https://example.com/activate' },
  })
  @IsObject()
  @IsOptional()
  @Expose()
  context?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'HTML content (if not using template)',
    example: '<h1>Welcome</h1>',
  })
  @IsString()
  @IsOptional()
  @Expose()
  html?: string;

  @ApiPropertyOptional({
    description: 'Plain text content',
    example: 'Welcome to our service',
  })
  @IsString()
  @IsOptional()
  @Expose()
  text?: string;

  @ApiPropertyOptional({
    description: 'CC email addresses',
    example: ['admin@example.com'],
  })
  @IsOptional()
  @Expose()
  cc?: string | string[];

  @ApiPropertyOptional({
    description: 'BCC email addresses',
    example: ['bcc@example.com'],
  })
  @IsOptional()
  @Expose()
  bcc?: string | string[];
}
