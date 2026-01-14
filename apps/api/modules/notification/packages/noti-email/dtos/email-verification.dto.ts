import { Expose } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class EmailVerificationDto {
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
    description: 'Email verification link',
    example: 'https://example.com/verify/token',
  })
  @IsString()
  @IsNotEmpty()
  verificationLink: string;
}
