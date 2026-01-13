import { Repository } from 'typeorm';

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { DEFAULT_CHANNEL_SETTINGS } from '../constants';
import type { UpdateUserSettingsDto } from '../dtos';
import type { NotificationSettings } from '../entities';
import { UserSettingsEntity } from '../entities';

@Injectable()
export class UserSettingsService {
  private readonly logger = new Logger(UserSettingsService.name);

  constructor(
    @InjectRepository(UserSettingsEntity)
    private readonly userSettingsRepository: Repository<UserSettingsEntity>,
  ) {}

  /**
   * Get default notification settings
   */
  private getDefaultNotificationSettings(): NotificationSettings {
    return {
      inApp: { ...DEFAULT_CHANNEL_SETTINGS.inApp },
      email: { ...DEFAULT_CHANNEL_SETTINGS.email },
    };
  }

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
      notificationSettings: this.getDefaultNotificationSettings(),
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
    let settings = await this.getUserSettings(userId);

    // Update notification settings if provided
    if (updateDto.notificationSettings) {
      settings = await this.updateNotificationSettings(userId, updateDto.notificationSettings);
    }

    return settings;
  }

  /**
   * Update notification settings
   */
  async updateNotificationSettings(
    userId: string,
    notificationSettings: Partial<NotificationSettings>,
  ): Promise<UserSettingsEntity> {
    let settings = await this.userSettingsRepository.findOne({
      where: { userId },
    });

    if (!settings) {
      settings = await this.createDefaultSettings(userId);
    }

    // Deep merge notification settings
    settings.notificationSettings = this.deepMerge(
      settings.notificationSettings || this.getDefaultNotificationSettings(),
      notificationSettings,
    );

    await this.userSettingsRepository.save(settings);
    this.logger.log(`Updated notification settings for user ${userId}`);

    return settings;
  }

  /**
   * Check if notification is enabled for user
   */
  async isNotificationEnabled(userId: string, channel: string, type?: string): Promise<boolean> {
    const settings = await this.getUserSettings(userId);

    if (!settings.notificationSettings?.[channel]) {
      return false;
    }

    const channelSettings = settings.notificationSettings[channel];

    // Check if channel is enabled
    if (channelSettings.enabled === false) {
      return false;
    }

    // If specific type is provided, check that
    if (type && channelSettings[type] !== undefined) {
      return channelSettings[type];
    }

    return channelSettings.enabled ?? true;
  }

  /**
   * Deep merge two objects
   */
  private deepMerge(target: any, source: any): any {
    const output = { ...target };
    if (this.isObject(target) && this.isObject(source)) {
      Object.keys(source).forEach(key => {
        if (this.isObject(source[key])) {
          if (!(key in target)) {
            Object.assign(output, { [key]: source[key] });
          } else {
            output[key] = this.deepMerge(target[key], source[key]);
          }
        } else {
          Object.assign(output, { [key]: source[key] });
        }
      });
    }
    return output;
  }

  private isObject(item: any): boolean {
    return item && typeof item === 'object' && !Array.isArray(item);
  }
}
