import { Repository } from 'typeorm';

import { PasswordHash, UserRole } from '@app/common';
import { UserService } from '@app/module/user';
import { UserEntity } from '@app/module/user/entities/user.entity';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { LoginResponseDto } from '../dtos/login-response.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { RegisterRequestDto } from '../dtos/register-request.dto';
import { RefreshTokenEntity } from '../entities/refresh-token.entity';
import { UserRoleToTokenRoleMapper } from '../mapper/token-role.mapper';
import { TokenService } from './token.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(RefreshTokenEntity)
    private readonly refreshTokenRepository: Repository<RefreshTokenEntity>,
    private readonly tokenService: TokenService,
    private readonly mapper: UserRoleToTokenRoleMapper,
    private readonly userService: UserService,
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
      role: UserRole.BASIC,
      password: dto.password ? PasswordHash.hashPassword(dto.password) : undefined,
    });
    await this.userService.create(userData);
  }

  async validateGoogleUser(googleUser: {
    googleId: string;
    email: string;
    fullName: string;
    picture?: string;
  }): Promise<LoginResponseDto> {
    // Try to find existing user by email
    let user = await this.userService.findByUsernameOrEmail(googleUser.email);

    if (!user) {
      // Create new user if doesn't exist
      const userData = UserEntity.create({
        username: googleUser.email,
        email: googleUser.email,
        fullName: googleUser.fullName,
        role: UserRole.BASIC,
        password: undefined, // No password for OAuth users
      });
      user = await this.userService.create(userData);
    }

    // Generate tokens and return
    return this.login({ id: user.id, role: user.role });
  }
}
