import { Expose } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WelcomeEmailDto {
  @Expose()
  @ApiProperty({
    description: 'Recipient email address',
    example: 'user@example.com',
  })
  @IsString()
  @IsNotEmpty()
  to: string;

  @Expose()
  @ApiProperty({
    description: 'User name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  userName: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Activation link for the user',
    example: 'https://example.com/activate/token',
  })
  @IsString()
  @IsOptional()
  activationLink?: string;
}
