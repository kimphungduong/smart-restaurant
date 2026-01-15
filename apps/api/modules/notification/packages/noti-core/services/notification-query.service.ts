import { Repository } from 'typeorm';

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import type { NotificationMessageType } from '../../noti-message';
import { NotificationEntity } from '../entities/notification.entity';

export interface NotificationListOptions {
  page?: number;
  limit?: number;
  isRead?: boolean;
  type?: NotificationMessageType;
}

@Injectable()
export class NotificationQueryService {
  private readonly logger = new Logger(NotificationQueryService.name);

  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notificationRepository: Repository<NotificationEntity>,
  ) {}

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
