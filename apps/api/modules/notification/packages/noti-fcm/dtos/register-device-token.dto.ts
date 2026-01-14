import { Expose } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { DevicePlatform } from '../entities';

export class RegisterDeviceTokenDto {
  @Expose()
  @ApiProperty({
    description: 'FCM device token',
    example: 'dXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
  })
  @IsString()
  @IsNotEmpty()
  fcmToken: string;

  @Expose()
  @ApiProperty({
    description: 'Unique device identifier',
    example: 'device-123-abc',
  })
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @Expose()
  @ApiProperty({
    description: 'Device platform',
    enum: DevicePlatform,
    example: DevicePlatform.WEB,
  })
  @IsEnum(DevicePlatform)
  @IsNotEmpty()
  platform: DevicePlatform;

  @Expose()
  @ApiPropertyOptional({
    description: 'Device name (optional)',
    example: 'Chrome on Windows 11',
  })
  @IsString()
  @IsOptional()
  deviceName?: string;
}
