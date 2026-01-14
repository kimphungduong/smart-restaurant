import { Repository } from 'typeorm';

import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { NotificationSettingsService } from '../../../../user-settings/services/notification-settings.service';
import { UserService } from '../../../../user/services/user.service';
import { NotiEmailService } from '../../noti-email';
import { NotiFcmService } from '../../noti-fcm';
import type { NotificationMessageData, NotificationMessageType } from '../../noti-message';
import { NotiMessageService } from '../../noti-message';
import { NotiSseService } from '../../noti-sse';
import { getForcedChannels, shouldPersistNotification } from '../constants';
import { NotificationChannel, NotificationEntity } from '../entities/notification.entity';

export interface SendNotificationOptions {
  userId: string;
  type: NotificationMessageType;
  data: NotificationMessageData;
  channels?: NotificationChannel[]; // If not specified, use user's settings
}

export interface NotificationListOptions {
  page?: number;
  limit?: number;
  isRead?: boolean;
  type?: NotificationMessageType;
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notificationRepository: Repository<NotificationEntity>,
    private readonly notiMessageService: NotiMessageService,
    private readonly notificationSettingsService: NotificationSettingsService,
    @Inject(NotiSseService)
    private readonly notiSseService: NotiSseService,
    @Inject(NotiFcmService)
    private readonly notiFcmService: NotiFcmService,
    @Inject(NotiEmailService)
    private readonly notiEmailService: NotiEmailService,
    @Inject(UserService)
    private readonly userService: UserService,
  ) {}

  /**
   * Send notification to user
   * This is the main method that other modules should call
   */
  async send(options: SendNotificationOptions): Promise<NotificationEntity | null> {
    const { userId, type, data, channels } = options;

    // Generate notification message from template
    const message = this.notiMessageService.createNotification(type, data);

    // Check if this notification should be persisted to database
    const shouldPersist = shouldPersistNotification(type);

    // Determine which channels to use
    const targetChannels = await this.determineTargetChannels(userId, type, channels);

    if (targetChannels.length === 0) {
      this.logger.warn(`No channels available for notification type ${type} to user ${userId}`);
      return null;
    }

    // Create notification entity (persisted or transient)
    const notification = await this.createNotificationEntity(
      userId,
      message,
      targetChannels,
      shouldPersist,
    );

    // Send through channels
    const sentChannels = await this.sendThroughChannels(notification, targetChannels);

    // Update sent channels if persisted
    await this.updateSentChannels(notification, sentChannels, shouldPersist);

    return shouldPersist ? notification : null;
  }

  /**
   * Determine which channels to use for notification
   */
  private async determineTargetChannels(
    userId: string,
    type: NotificationMessageType,
    explicitChannels?: NotificationChannel[],
  ): Promise<NotificationChannel[]> {
    // Check if this notification type forces specific channels
    const forcedChannels = getForcedChannels(type);

    if (forcedChannels) {
      this.logger.log(`Using forced channels for ${type}: ${forcedChannels.join(', ')}`);
      return forcedChannels;
    }

    if (explicitChannels) {
      return explicitChannels;
    }

    // Get channels from user settings
    return this.getEnabledChannels(userId, type);
  }

  /**
   * Create notification entity (persisted or transient)
   */
  private async createNotificationEntity(
    userId: string,
    message: any,
    targetChannels: NotificationChannel[],
    shouldPersist: boolean,
  ): Promise<NotificationEntity> {
    if (shouldPersist) {
      const notification = this.notificationRepository.create({
        userId,
        type: message.type,
        title: message.title,
        body: message.body,
        markdown: message.markdown,
        data: message.data,
        icon: message.icon,
        image: message.image,
        actionUrl: message.actionUrl,
        channels: targetChannels,
        sentChannels: [],
        isRead: false,
      });

      await this.notificationRepository.save(notification);
      this.logger.log(`Notification ${notification.id} created and persisted for user ${userId}`);
      return notification;
    }

    // For transient notifications, create temporary entity
    this.logger.log(
      `Transient notification ${message.type} created for user ${userId} - not persisting to database`,
    );

    return {
      userId,
      type: message.type,
      title: message.title,
      body: message.body,
      markdown: message.markdown,
      data: message.data,
      icon: message.icon,
      image: message.image,
      actionUrl: message.actionUrl,
    } as NotificationEntity;
  }

  /**
   * Update sent channels after sending
   */
  private async updateSentChannels(
    notification: NotificationEntity,
    sentChannels: NotificationChannel[],
    shouldPersist: boolean,
  ): Promise<void> {
    if (shouldPersist && notification.id) {
      notification.sentChannels = sentChannels;
      await this.notificationRepository.save(notification);

      this.logger.log(
        `Notification ${notification.id} sent to user ${notification.userId} via channels: ${sentChannels.join(', ')}`,
      );
    } else {
      this.logger.log(
        `Transient notification ${notification.type} sent to user ${notification.userId} via channels: ${sentChannels.join(', ')}`,
      );
    }
  }

  /**
   * Get enabled channels for a notification type based on user settings
   */
  private async getEnabledChannels(
    userId: string,
    type: NotificationMessageType,
  ): Promise<NotificationChannel[]> {
    const channels: NotificationChannel[] = [];

    try {
      // Check if notification type is enabled
      const isEnabled = await this.notificationSettingsService.isNotificationEnabled(userId, type);

      if (!isEnabled) {
        return channels;
      }

      // Get notification settings to check which channels are enabled
      const settings = await this.notificationSettingsService.getNotificationSettings(userId);

      // Map notification settings channels to NotificationChannel enum
      if (settings.inApp?.enabled) {
        channels.push(NotificationChannel.SSE);
        channels.push(NotificationChannel.FCM);
      }
      if (settings.email?.enabled) {
        channels.push(NotificationChannel.EMAIL);
      }
    } catch (error) {
      this.logger.error(`Error getting enabled channels for user ${userId}: ${error.message}`);
      // Default to SSE if error
      channels.push(NotificationChannel.SSE);
    }

    return channels;
  }

  /**
   * Send notification through specified channels
   */
  private async sendThroughChannels(
    notification: NotificationEntity,
    channels: NotificationChannel[],
  ): Promise<NotificationChannel[]> {
    const sentChannels: NotificationChannel[] = [];

    for (const channel of channels) {
      try {
        switch (channel) {
          case NotificationChannel.SSE:
            await this.sendViaSSE(notification);
            sentChannels.push(NotificationChannel.SSE);
            break;

          case NotificationChannel.FCM:
            await this.sendViaFCM(notification);
            sentChannels.push(NotificationChannel.FCM);
            break;

          case NotificationChannel.EMAIL:
            await this.sendViaEmail(notification);
            sentChannels.push(NotificationChannel.EMAIL);
            break;

          default:
            this.logger.warn(`Unknown channel: ${channel}`);
        }
      } catch (error) {
        this.logger.error(
          `Failed to send notification via ${channel}: ${error.message}`,
          error.stack,
        );
      }
    }

    return sentChannels;
  }

  /**
   * Send notification via SSE
   */
  private async sendViaSSE(notification: NotificationEntity): Promise<void> {
    this.notiSseService.emitToChannel(`user:${notification.userId}`, {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      body: notification.body,
      icon: notification.icon,
      image: notification.image,
      actionUrl: notification.actionUrl,
      data: notification.data,
      createdAt: notification.createdAt,
    });
    this.logger.log(`Notification ${notification.id} sent via SSE`);
  }

  /**
   * Send notification via FCM
   */
  private async sendViaFCM(notification: NotificationEntity): Promise<void> {
    // Get user's FCM tokens
    const tokens = await this.notiFcmService.getActiveTokensForUser(notification.userId);

    if (tokens.length === 0) {
      this.logger.warn(`No FCM tokens found for user ${notification.userId}`);
      return;
    }

    // Send to all user's devices
    const result = await this.notiFcmService.sendToDevices(tokens, {
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.image,
      },
      data: {
        notificationId: notification.id,
        type: notification.type,
        actionUrl: notification.actionUrl || '',
        ...notification.data,
      },
    });

    if (result.success) {
      this.logger.log(
        `Notification ${notification.id} sent via FCM to ${tokens.length} devices (${result.successCount} success, ${result.failureCount} failed)`,
      );
    } else {
      throw new Error(result.error || 'FCM send failed');
    }
  }

  /**
   * Send notification via Email
   */
  private async sendViaEmail(notification: NotificationEntity): Promise<void> {
    // Get user email
    const user = await this.userService.findById(notification.userId);

    if (!user.email) {
      this.logger.warn(`No email found for user ${notification.userId}`);
      return;
    }

    // Send email with markdown content
    const result = await this.notiEmailService.sendEmail({
      to: user.email,
      subject: notification.title,
      html: notification.markdown || notification.body,
      text: notification.body,
    });

    if (result.success) {
      this.logger.log(`Notification ${notification.id} sent via Email to ${user.email}`);
    } else {
      throw new Error(result.error || 'Email send failed');
    }
  }

  /**
   * List notifications for user
   */
  async list(
    userId: string,
    options: NotificationListOptions = {},
  ): Promise<{ items: NotificationEntity[]; total: number }> {
    const { page = 1, limit = 20, isRead, type } = options;

    const query = this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId })
      .andWhere('notification.deletedAt IS NULL');

    if (isRead !== undefined) {
      query.andWhere('notification.isRead = :isRead', { isRead });
    }

    if (type) {
      query.andWhere('notification.type = :type', { type });
    }

    query
      .orderBy('notification.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await query.getManyAndCount();

    return {
      items,
      total,
    };
  }

  /**
   * Get unread count for user
   */
  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.count({
      where: {
        userId,
        isRead: false,
        deletedAt: null,
      },
    });
  }

  /**
   * Mark notification as read
   */
  async markAsRead(userId: string, notificationId: string): Promise<NotificationEntity> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId, userId, deletedAt: null },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();
      await this.notificationRepository.save(notification);
    }

    return notification;
  }

  /**
   * Mark all notifications as read for user
   */
  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository
      .createQueryBuilder()
      .update(NotificationEntity)
      .set({
        isRead: true,
        readAt: new Date(),
      })
      .where('userId = :userId', { userId })
      .andWhere('isRead = :isRead', { isRead: false })
      .andWhere('deletedAt IS NULL')
      .execute();

    this.logger.log(`Marked all notifications as read for user ${userId}`);
  }

  /**
   * Delete notification (soft delete)
   */
  async delete(userId: string, notificationId: string): Promise<void> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId, userId, deletedAt: null },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    await this.notificationRepository.softRemove(notification);
    this.logger.log(`Deleted notification ${notificationId} for user ${userId}`);
  }

  /**
   * Delete all notifications for user (soft delete)
   */
  async deleteAll(userId: string): Promise<void> {
    await this.notificationRepository
      .createQueryBuilder()
      .softDelete()
      .where('userId = :userId', { userId })
      .andWhere('deletedAt IS NULL')
      .execute();

    this.logger.log(`Deleted all notifications for user ${userId}`);
  }
}
