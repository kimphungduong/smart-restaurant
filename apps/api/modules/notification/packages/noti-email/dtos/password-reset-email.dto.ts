import { Expose } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class PasswordResetEmailDto {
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
  @ApiProperty({
    description: 'Password reset link',
    example: 'https://example.com/reset/token',
  })
  @IsString()
  @IsNotEmpty()
  resetLink: string;
}
