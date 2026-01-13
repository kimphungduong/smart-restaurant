import { Repository } from 'typeorm';

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { DEFAULT_CHANNEL_SETTINGS } from '../constants';
import type { NotificationSettings } from '../entities';
import { UserSettingsEntity } from '../entities';
import { deepMerge } from '../utils';

@Injectable()
export class NotificationSettingsService {
  private readonly logger = new Logger(NotificationSettingsService.name);

  constructor(
    @InjectRepository(UserSettingsEntity)
    private readonly userSettingsRepository: Repository<UserSettingsEntity>,
  ) {}

  /**
   * Get default notification settings
   */
  getDefaultNotificationSettings(): NotificationSettings {
    return {
      inApp: { ...DEFAULT_CHANNEL_SETTINGS.inApp },
      email: { ...DEFAULT_CHANNEL_SETTINGS.email },
    };
  }

  /**
   * Get notification settings for user
   */
  async getNotificationSettings(userId: string): Promise<NotificationSettings | null> {
    const settings = await this.userSettingsRepository.findOne({
      where: { userId },
    });

    return settings?.notificationSettings || null;
  }

  /**
   * Update notification settings for user
   */
  async updateNotificationSettings(
    userId: string,
    notificationSettings: Partial<NotificationSettings>,
  ): Promise<NotificationSettings> {
    let settings = await this.userSettingsRepository.findOne({
      where: { userId },
    });

    if (!settings) {
      // Create new settings if not exist
      settings = this.userSettingsRepository.create({
        userId,
        notificationSettings: this.getDefaultNotificationSettings(),
      });
    }

    // Deep merge notification settings
    settings.notificationSettings = deepMerge(
      settings.notificationSettings || this.getDefaultNotificationSettings(),
      notificationSettings,
    );

    await this.userSettingsRepository.save(settings);
    this.logger.log(`Updated notification settings for user ${userId}`);

    return settings.notificationSettings;
  }

  /**
   * Check if notification is enabled for user
   */
  async isNotificationEnabled(userId: string, channel: string, type?: string): Promise<boolean> {
    const notificationSettings = await this.getNotificationSettings(userId);

    if (!notificationSettings?.[channel]) {
      return false;
    }

    const channelSettings = notificationSettings[channel];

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
}
