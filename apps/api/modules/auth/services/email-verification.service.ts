import { Repository } from 'typeorm';

import { getConfig } from '@app/common';
import { UserService } from '@app/module/user';
import { UserEntity } from '@app/module/user/entities/user.entity';
import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { NOTIFICATION_TYPE } from '../../notification/packages/noti-core/constants';
import { NotificationSenderService } from '../../notification/packages/noti-core/services/notification-sender.service';

@Injectable()
export class EmailVerificationService {
  private readonly logger = new Logger(EmailVerificationService.name);

  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly notificationSenderService: NotificationSenderService,
    private readonly userService: UserService,
  ) {}

  /**
   * Generate a random 6-digit OTP code
   */
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Send verification email to user
   * @param userId User ID
   * @returns Verification token
   */
  async sendVerificationEmail(userId: string): Promise<void> {
    const user = await this.userService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.emailVerified) {
      throw new BadRequestException('Email already verified');
    }

    // Generate new OTP code
    const otpCode = this.generateOTP();
    const expiresAt = new Date();
    const expirationMinutes = getConfig('auth.emailVerification.otpExpirationMinutes') || 15;
    expiresAt.setMinutes(expiresAt.getMinutes() + expirationMinutes); // OTP expires based on config

    // Save OTP to database
    user.emailVerificationOtp = otpCode;
    user.emailVerificationOtpExpiresAt = expiresAt;
    await this.userRepository.save(user);

    // Send email with OTP code
    try {
      await this.notificationSenderService.send({
        userId,
        type: NOTIFICATION_TYPE.EMAIL_VERIFICATION,
        data: {
          email: user.email,
          otpCode,
          userName: user.fullName,
          expirationMinutes,
        },
      });

      this.logger.log(`Verification email sent to ${user.email}`);
    } catch (error) {
      this.logger.error(`Failed to send verification email: ${error.message}`);
      throw new BadRequestException('Failed to send verification email');
    }
  }

  /**
   * Verify email with OTP code
   * @param email User email
   * @param otpCode OTP code
   */
  async verifyEmail(email: string, otpCode: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { email, emailVerificationOtp: otpCode },
    });

    if (!user) {
      throw new BadRequestException('Invalid OTP code or email');
    }

    if (user.emailVerified) {
      throw new BadRequestException('Email already verified');
    }

    // Check if OTP has expired
    if (!user.emailVerificationOtpExpiresAt || user.emailVerificationOtpExpiresAt < new Date()) {
      throw new BadRequestException('OTP code has expired. Please request a new one.');
    }

    // Mark email as verified and clear the OTP
    user.emailVerified = true;
    user.emailVerificationOtp = null;
    user.emailVerificationOtpExpiresAt = null;
    await this.userRepository.save(user);

    this.logger.log(`Email verified for user ${user.id}`);
  }

  /**
   * Resend verification email
   * @param email User email
   */
  async resendVerificationEmail(email: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.emailVerified) {
      throw new BadRequestException('Email already verified');
    }

    await this.sendVerificationEmail(user.id);
  }
}
