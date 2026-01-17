import { Repository } from 'typeorm';

import { PasswordHash, UserRole, getConfig } from '@app/common';
import { UserService } from '@app/module/user';
import { UserEntity } from '@app/module/user/entities/user.entity';
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { NOTIFICATION_TYPE } from '../../notification/packages/noti-core/constants';
import { NotificationSenderService } from '../../notification/packages/noti-core/services/notification-sender.service';
import { LoginResponseDto } from '../dtos/login-response.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { RegisterRequestDto } from '../dtos/register-request.dto';
import { RefreshTokenEntity } from '../entities/refresh-token.entity';
import { UserRoleToTokenRoleMapper } from '../mapper/token-role.mapper';
import { EmailVerificationService } from './email-verification.service';
import { TokenService } from './token.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(RefreshTokenEntity)
    private readonly refreshTokenRepository: Repository<RefreshTokenEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly tokenService: TokenService,
    private readonly mapper: UserRoleToTokenRoleMapper,
    private readonly userService: UserService,
    private readonly emailVerificationService: EmailVerificationService,
    private readonly notificationSenderService: NotificationSenderService,
  ) {}

  async login(user: { id: string; role: UserRole }): Promise<LoginResponseDto> {
    const tokenRole = this.mapper.map(user.role);
    const { accessToken, refreshToken, refreshId, expiresIn } =
      await this.tokenService.generateTokens(user.id, tokenRole);

    const refreshTokenExpiresAt = new Date(
      Date.now() + this.tokenService.getRefreshTokenExpiresIn() * 1000,
    );
    await this.refreshTokenRepository.save({
      id: refreshId,
      userId: user.id,
      tokenRole,
      expiresAt: refreshTokenExpiresAt,
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_role: tokenRole,
      expires_in: expiresIn,
    };
  }

  async refresh(dto: RefreshTokenDto): Promise<LoginResponseDto> {
    const refreshTokenRecord = await this.refreshTokenRepository.findOne({
      where: { id: dto.refreshToken },
    });

    if (!refreshTokenRecord || refreshTokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const { accessToken, refreshToken, refreshId, expiresIn } =
      await this.tokenService.generateTokens(
        { id: refreshTokenRecord.userId } as any,
        refreshTokenRecord.tokenRole,
      );

    refreshTokenRecord.id = refreshId;
    refreshTokenRecord.expiresAt = new Date(
      Date.now() + this.tokenService.getRefreshTokenExpiresIn() * 1000,
    );

    await this.refreshTokenRepository.save(refreshTokenRecord);

    await this.refreshTokenRepository.delete({
      userId: refreshTokenRecord.userId,
      id: dto.refreshToken,
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_role: refreshTokenRecord.tokenRole,
      expires_in: expiresIn,
    };
  }

  async logout(userId: string): Promise<void> {
    await this.refreshTokenRepository.delete({ userId });
  }

  async register(dto: RegisterRequestDto): Promise<void> {
    const userData = UserEntity.create({
      username: dto.email,
      email: dto.email,
      fullName: dto.fullName,
      phone: dto.phone,
      role: UserRole.BASIC,
      password: dto.password ? PasswordHash.hashPassword(dto.password) : undefined,
      emailVerified: false,
    });
    const createdUser = await this.userService.create(userData);

    // Send verification email
    await this.emailVerificationService.sendVerificationEmail(createdUser.id);
  }

  /**
   * Generate a random 6-digit OTP code
   */
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Generate a random secure password
   */
  private generateSecurePassword(): string {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
    }
    return password;
  }

  /**
   * Send password reset OTP to user's email
   */
  async sendPasswordResetOTP(email: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new NotFoundException('User not found with this email');
    }

    if (!user.emailVerified) {
      throw new BadRequestException('Please verify your email first');
    }

    // Generate new OTP code
    const otpCode = this.generateOTP();
    const expiresAt = new Date();
    const expirationMinutes = getConfig('auth.emailVerification.otpExpirationMinutes') || 15;
    expiresAt.setMinutes(expiresAt.getMinutes() + expirationMinutes);

    // Save OTP to database
    user.passwordResetOtp = otpCode;
    user.passwordResetOtpExpiresAt = expiresAt;
    await this.userRepository.save(user);

    // Send email with OTP code
    try {
      await this.notificationSenderService.send({
        userId: user.id,
        type: NOTIFICATION_TYPE.PASSWORD_RESET,
        data: {
          email: user.email,
          otpCode,
          userName: user.fullName,
          expirationMinutes,
        },
      });

      this.logger.log(`Password reset OTP sent to ${user.email}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email: ${error.message}`);
      throw new BadRequestException('Failed to send password reset email');
    }
  }

  /**
   * Verify password reset OTP and automatically reset password
   */
  async verifyPasswordResetOTP(email: string, otpCode: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { email, passwordResetOtp: otpCode },
    });

    if (!user) {
      throw new BadRequestException('Invalid OTP code or email');
    }

    // Check if OTP has expired
    if (!user.passwordResetOtpExpiresAt || user.passwordResetOtpExpiresAt < new Date()) {
      throw new BadRequestException('OTP code has expired. Please request a new one.');
    }

    // Generate new secure password
    const newPassword = this.generateSecurePassword();

    // Update password and clear OTP
    user.password = PasswordHash.hashPassword(newPassword);
    user.passwordResetOtp = null;
    user.passwordResetOtpExpiresAt = null;
    await this.userRepository.save(user);

    // Send email with new password
    try {
      await this.notificationSenderService.send({
        userId: user.id,
        type: NOTIFICATION_TYPE.PASSWORD_RESET_SUCCESS,
        data: {
          email: user.email,
          newPassword,
          userName: user.fullName,
        },
      });

      this.logger.log(`New password sent to ${user.email}`);
    } catch (error) {
      this.logger.error(`Failed to send new password email: ${error.message}`);
      throw new BadRequestException('Failed to send new password email');
    }

    this.logger.log(`Password reset successfully for user ${user.id}`);
  }
}
