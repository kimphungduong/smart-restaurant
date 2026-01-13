import { Expose } from 'class-transformer';

import { DevicePlatform } from '../entities';

export class RegisterDeviceTokenResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  fcmToken: string;

  @Expose()
  deviceId: string;

  @Expose()
  platform: DevicePlatform;

  @Expose()
  deviceName?: string;

  @Expose()
  isActive: boolean;

  @Expose()
  lastUsedAt?: Date;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
