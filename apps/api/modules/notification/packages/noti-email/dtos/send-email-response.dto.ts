import { IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendEmailResponseDto {
  @ApiProperty({
    description: 'Whether the email was sent successfully',
    example: true,
  })
  success: boolean;

  @ApiPropertyOptional({
    description: 'Message ID from the email service',
    example: '<b658f8ca-6296-ccf4-8306-87d57a0b4321@example.com>',
  })
  @IsString()
  @IsOptional()
  messageId?: string;

  @ApiPropertyOptional({
    description: 'Error message if sending failed',
    example: 'Invalid email address',
  })
  @IsString()
  @IsOptional()
  error?: string;
}
