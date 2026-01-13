import * as admin from 'firebase-admin';

import { Repository } from 'typeorm';

import { getConfig } from '@app/common';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import type { RegisterDeviceTokenDto } from '../dtos';
import { FcmTokenEntity } from '../entities';
import type { FcmOptions, FcmTopicManagementResult, SendFcmResult } from '../interfaces';

@Injectable()
export class NotiFcmService implements OnModuleInit {
  private readonly logger = new Logger(NotiFcmService.name);
  private messaging: admin.messaging.Messaging;
  private isInitialized = false;

  constructor(
    @InjectRepository(FcmTokenEntity)
    private readonly fcmTokenRepository: Repository<FcmTokenEntity>,
  ) {}

  async onModuleInit() {
    this.initializeFirebase();
  }

  /**
   * Initialize Firebase Admin SDK
   */
  private initializeFirebase() {
    try {
      const fcmConfig = getConfig('notification.fcm');

      if (!fcmConfig.enabled) {
        this.logger.warn('FCM is disabled in configuration');
        return;
      }

      if (!fcmConfig.serviceAccountPath && !fcmConfig.serviceAccount) {
        this.logger.warn('FCM service account not configured');
        return;
      }

      // Check if already initialized
      if (admin.apps.length > 0) {
        this.messaging = admin.messaging();
        this.isInitialized = true;
        this.logger.log('Firebase Admin SDK already initialized');
        return;
      }

      // Initialize with service account
      const credential = fcmConfig.serviceAccountPath
        ? admin.credential.cert(fcmConfig.serviceAccountPath)
        : admin.credential.cert(fcmConfig.serviceAccount);

      admin.initializeApp({
        credential,
      });

      this.messaging = admin.messaging();
      this.isInitialized = true;
      this.logger.log('Firebase Admin SDK initialized successfully');
    } catch (error) {
      this.logger.error(`Failed to initialize Firebase: ${error.message}`, error.stack);
    }
  }

  /**
   * Check if FCM is initialized
   */
  private checkInitialized(): boolean {
    if (!this.isInitialized) {
      this.logger.error('FCM is not initialized');
      return false;
    }
    return true;
  }

  /**
   * Send notification to a single device
   */
  async sendToDevice(token: string, options: FcmOptions): Promise<SendFcmResult> {
    if (!this.checkInitialized()) {
      return { success: false, error: 'FCM is not initialized' };
    }

    try {
      const message: admin.messaging.Message = {
        token,
        ...this.buildMessage(options),
      };

      const response = await this.messaging.send(message);
      this.logger.log(`Notification sent successfully to device: ${response}`);

      return {
        success: true,
        messageId: response,
      };
    } catch (error) {
      this.logger.error(`Failed to send notification to device: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Send notification to multiple devices
   */
  async sendToDevices(tokens: string[], options: FcmOptions): Promise<SendFcmResult> {
    if (!this.checkInitialized()) {
      return { success: false, error: 'FCM is not initialized' };
    }

    try {
      const message = this.buildMessage(options);
      const response = await this.messaging.sendEachForMulticast({
        tokens,
        ...message,
      });

      this.logger.log(
        `Batch notification sent: ${response.successCount} success, ${response.failureCount} failure`,
      );

      return {
        success: response.failureCount === 0,
        successCount: response.successCount,
        failureCount: response.failureCount,
      };
    } catch (error) {
      this.logger.error(`Failed to send batch notifications: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Send notification to a topic
   */
  async sendToTopic(topic: string, options: FcmOptions): Promise<SendFcmResult> {
    if (!this.checkInitialized()) {
      return { success: false, error: 'FCM is not initialized' };
    }

    try {
      const message: admin.messaging.Message = {
        topic,
        ...this.buildMessage(options),
      };

      const response = await this.messaging.send(message);
      this.logger.log(`Notification sent successfully to topic ${topic}: ${response}`);

      return {
        success: true,
        messageId: response,
      };
    } catch (error) {
      this.logger.error(`Failed to send notification to topic: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Send notification based on condition
   */
  async sendToCondition(condition: string, options: FcmOptions): Promise<SendFcmResult> {
    if (!this.checkInitialized()) {
      return { success: false, error: 'FCM is not initialized' };
    }

    try {
      const message: admin.messaging.Message = {
        condition,
        ...this.buildMessage(options),
      };

      const response = await this.messaging.send(message);
      this.logger.log(`Notification sent successfully with condition: ${response}`);

      return {
        success: true,
        messageId: response,
      };
    } catch (error) {
      this.logger.error(`Failed to send notification with condition: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Subscribe devices to a topic
   */
  async subscribeToTopic(tokens: string[], topic: string): Promise<FcmTopicManagementResult> {
    if (!this.checkInitialized()) {
      return { success: false, successCount: 0, failureCount: tokens.length };
    }

    try {
      const response = await this.messaging.subscribeToTopic(tokens, topic);

      this.logger.log(
        `Subscribed to topic ${topic}: ${response.successCount} success, ${response.failureCount} failure`,
      );

      const errors = response.errors?.map((error, _index) => ({
        index: error.index,
        error: error.error.message,
      }));

      return {
        success: response.failureCount === 0,
        successCount: response.successCount,
        failureCount: response.failureCount,
        errors,
      };
    } catch (error) {
      this.logger.error(`Failed to subscribe to topic: ${error.message}`);
      return {
        success: false,
        successCount: 0,
        failureCount: tokens.length,
      };
    }
  }

  /**
   * Unsubscribe devices from a topic
   */
  async unsubscribeFromTopic(tokens: string[], topic: string): Promise<FcmTopicManagementResult> {
    if (!this.checkInitialized()) {
      return { success: false, successCount: 0, failureCount: tokens.length };
    }

    try {
      const response = await this.messaging.unsubscribeFromTopic(tokens, topic);

      this.logger.log(
        `Unsubscribed from topic ${topic}: ${response.successCount} success, ${response.failureCount} failure`,
      );

      const errors = response.errors?.map((error, _index) => ({
        index: error.index,
        error: error.error.message,
      }));

      return {
        success: response.failureCount === 0,
        successCount: response.successCount,
        failureCount: response.failureCount,
        errors,
      };
    } catch (error) {
      this.logger.error(`Failed to unsubscribe from topic: ${error.message}`);
      return {
        success: false,
        successCount: 0,
        failureCount: tokens.length,
      };
    }
  }

  /**
   * Build FCM message from options
   */
  private buildMessage(
    options: FcmOptions,
  ): Omit<admin.messaging.Message, 'token' | 'topic' | 'condition'> {
    const message: Omit<admin.messaging.Message, 'token' | 'topic' | 'condition'> = {};

    // Notification
    if (options.notification) {
      message.notification = {
        title: options.notification.title,
        body: options.notification.body,
        imageUrl: options.notification.imageUrl,
      };
    }

    // Data
    if (options.data) {
      message.data = options.data;
    }

    // Android config
    if (options.android) {
      message.android = {
        priority: options.android.priority || 'high',
        ttl: options.android.ttl,
        collapseKey: options.android.collapseKey,
        restrictedPackageName: options.android.restrictedPackageName,
      };
    }

    // APNS config
    if (options.apns) {
      message.apns = {
        payload: {
          aps: {
            badge: options.apns.badge,
            sound: options.apns.sound,
            category: options.apns.category,
            threadId: options.apns.threadId,
          },
        },
      };
    }

    // Webpush config
    if (options.webpush) {
      message.webpush = {
        notification: {
          title: options.notification?.title || '',
          body: options.notification?.body || '',
          icon: options.webpush.icon,
          badge: options.webpush.badge,
          image: options.webpush.image,
        },
        fcmOptions: {
          link: options.webpush.link,
        },
      };
    }

    return message;
  }

  /**
   * Send notification with auto-detection of target
   */
  async sendNotification(options: FcmOptions): Promise<SendFcmResult> {
    if (options.token) {
      return this.sendToDevice(options.token, options);
    } else if (options.tokens) {
      return this.sendToDevices(options.tokens, options);
    } else if (options.topic) {
      return this.sendToTopic(options.topic, options);
    } else if (options.condition) {
      return this.sendToCondition(options.condition, options);
    } else {
      return {
        success: false,
        error: 'No target specified (token, tokens, topic, or condition)',
      };
    }
  }

  /**
   * Register or update device token
   */
  async registerDeviceToken(
    userId: string,
    registerDto: RegisterDeviceTokenDto,
  ): Promise<FcmTokenEntity> {
    // Check if token already exists for this user + device
    let tokenEntity = await this.fcmTokenRepository.findOne({
      where: {
        userId,
        deviceId: registerDto.deviceId,
      },
    });

    if (tokenEntity) {
      // Update existing token
      tokenEntity.fcmToken = registerDto.fcmToken;
      tokenEntity.platform = registerDto.platform;
      tokenEntity.deviceName = registerDto.deviceName;
      tokenEntity.isActive = true;
      tokenEntity.lastUsedAt = new Date();
    } else {
      // Create new token
      tokenEntity = this.fcmTokenRepository.create({
        userId,
        fcmToken: registerDto.fcmToken,
        deviceId: registerDto.deviceId,
        platform: registerDto.platform,
        deviceName: registerDto.deviceName,
        isActive: true,
        lastUsedAt: new Date(),
      });
    }

    await this.fcmTokenRepository.save(tokenEntity);
    this.logger.log(`Registered device token for user ${userId}, device ${registerDto.deviceId}`);

    return tokenEntity;
  }

  /**
   * Get active tokens for user
   */
  async getActiveTokensForUser(userId: string): Promise<string[]> {
    const tokens = await this.fcmTokenRepository.find({
      where: {
        userId,
        isActive: true,
      },
    });

    return tokens.map(token => token.fcmToken);
  }

  /**
   * Deactivate device token
   */
  async deactivateDeviceToken(userId: string, deviceId: string): Promise<void> {
    await this.fcmTokenRepository.update(
      {
        userId,
        deviceId,
      },
      {
        isActive: false,
      },
    );

    this.logger.log(`Deactivated device token for user ${userId}, device ${deviceId}`);
  }
}
