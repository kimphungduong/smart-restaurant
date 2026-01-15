import { Repository } from 'typeorm';

import { UserRole } from '@app/common';
import { UserService } from '@app/module/user';
import { UserEntity } from '@app/module/user/entities/user.entity';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { LoginResponseDto } from '../dtos/login-response.dto';
import { OAuthTempCodeEntity } from '../entities/oauth-temp-code.entity';
import { AuthService } from './auth.service';
import { TokenService } from './token.service';

@Injectable()
export class OpenIdService {
  constructor(
    @InjectRepository(OAuthTempCodeEntity)
    private readonly oauthTempCodeRepository: Repository<OAuthTempCodeEntity>,
    private readonly tokenService: TokenService,
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  async createOAuthTempCode(profile: {
    providerId: string;
    provider: string;
    email: string;
    fullName: string;
    picture?: string;
  }): Promise<string> {
    // Try to find existing user by email
    let user = await this.userService.findByUsernameOrEmail(profile.email);

    if (!user) {
      // Create new user if doesn't exist
      const userData = UserEntity.create({
        username: profile.email,
        email: profile.email,
        fullName: profile.fullName,
        role: UserRole.BASIC,
        password: undefined, // No password for OAuth users
        emailVerified: true, // OAuth users are pre-verified by provider
      });
      user = await this.userService.create(userData);
    }

    // Generate a random temporary code
    const code = this.tokenService.generateRandomToken();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Save the temporary code
    await this.oauthTempCodeRepository.save({
      code,
      userId: user.id,
      expiresAt,
      used: false,
    });

    return code;
  }

  async exchangeOAuthCode(code: string): Promise<LoginResponseDto> {
    const tempCode = await this.oauthTempCodeRepository.findOne({
      where: { code },
    });

    if (!tempCode) {
      throw new UnauthorizedException('Invalid authorization code');
    }

    if (tempCode.used) {
      throw new UnauthorizedException('Authorization code already used');
    }

    if (tempCode.expiresAt < new Date()) {
      await this.oauthTempCodeRepository.delete({ code });
      throw new UnauthorizedException('Authorization code expired');
    }

    // Mark as used
    tempCode.used = true;
    await this.oauthTempCodeRepository.save(tempCode);

    // Get user and generate tokens
    const user = await this.userService.findById(tempCode.userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Delete the temporary code
    await this.oauthTempCodeRepository.delete({ code });

    return this.authService.login({ id: user.id, role: user.role });
  }

  async cleanupExpiredCodes(): Promise<void> {
    await this.oauthTempCodeRepository
      .createQueryBuilder()
      .delete()
      .where('expiresAt < :now', { now: new Date() })
      .execute();
  }
}
