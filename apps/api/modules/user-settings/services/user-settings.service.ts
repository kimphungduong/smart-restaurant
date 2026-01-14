import { Repository } from 'typeorm';

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import type { UpdateUserSettingsDto } from '../dtos';
import { UserSettingsEntity } from '../entities';
import { NotificationSettingsService } from './notification-settings.service';

@Injectable()
export class UserSettingsService {
  private readonly logger = new Logger(UserSettingsService.name);

  constructor(
    @InjectRepository(UserSettingsEntity)
    private readonly userSettingsRepository: Repository<UserSettingsEntity>,
    private readonly notificationSettingsService: NotificationSettingsService,
  ) {}

  /**
   * Get user settings, create with defaults if not exist
   */
  async getUserSettings(userId: string): Promise<UserSettingsEntity> {
    let settings = await this.userSettingsRepository.findOne({
      where: { userId },
    });

    if (!settings) {
      settings = await this.createDefaultSettings(userId);
    }

    return settings;
  }

  /**
   * Create default settings for user
   */
  async createDefaultSettings(userId: string): Promise<UserSettingsEntity> {
    const settings = this.userSettingsRepository.create({
      userId,
      notificationSettings: this.notificationSettingsService.getDefaultNotificationSettings(),
    });

    await this.userSettingsRepository.save(settings);
    this.logger.log(`Created default settings for user ${userId}`);

    return settings;
  }

  /**
   * Update user settings
   */
  async updateUserSettings(
    userId: string,
    updateDto: UpdateUserSettingsDto,
  ): Promise<UserSettingsEntity> {
    // Ensure settings exist
    await this.getUserSettings(userId);

    // Update notification settings if provided
    if (updateDto.notificationSettings) {
      await this.notificationSettingsService.updateNotificationSettings(
        userId,
        updateDto.notificationSettings,
      );
    }

    // Return updated settings
    return this.getUserSettings(userId);
  }
}
