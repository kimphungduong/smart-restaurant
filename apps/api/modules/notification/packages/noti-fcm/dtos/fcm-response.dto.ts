import { IsNumber, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendFcmResponseDto {
  @ApiProperty({
    description: 'Whether the notification was sent successfully',
    example: true,
  })
  success: boolean;

  @ApiPropertyOptional({
    description: 'Message ID from Firebase',
    example: 'projects/myproject/messages/0:1234567890',
  })
  @IsString()
  @IsOptional()
  messageId?: string;

  @ApiPropertyOptional({
    description: 'Number of successful sends (for batch)',
    example: 5,
  })
  @IsNumber()
  @IsOptional()
  successCount?: number;

  @ApiPropertyOptional({
    description: 'Number of failed sends (for batch)',
    example: 0,
  })
  @IsNumber()
  @IsOptional()
  failureCount?: number;

  @ApiPropertyOptional({
    description: 'Error message if sending failed',
    example: 'Invalid registration token',
  })
  @IsString()
  @IsOptional()
  error?: string;
}

export class TopicManagementResponseDto {
  @ApiProperty({
    description: 'Whether the operation was successful',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Number of successful operations',
    example: 10,
  })
  @IsNumber()
  successCount: number;

  @ApiProperty({
    description: 'Number of failed operations',
    example: 0,
  })
  @IsNumber()
  failureCount: number;

  @ApiPropertyOptional({
    description: 'Error details for failed operations',
    example: [{ index: 0, error: 'Invalid token' }],
  })
  @IsOptional()
  errors?: Array<{ index: number; error: string }>;
}
