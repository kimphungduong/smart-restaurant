import { DynamicModule, Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';

import { NotiCoreModule } from '../notification/packages/noti-core';
import { UserEntity } from '../user/entities/user.entity';
import { UserModule } from '../user/user.module';
import { AuthController } from './controllers/auth.controller';
import { OpenIdController } from './controllers/openid.controller';
import { OAuthTempCodeEntity } from './entities/oauth-temp-code.entity';
import { RefreshTokenEntity } from './entities/refresh-token.entity';
import { JwtAuthGuard, TokenRoleGuard } from './guards';
import { UserRoleToTokenRoleMapper } from './mapper/token-role.mapper';
import { AuthService } from './services/auth.service';
import { EmailVerificationService } from './services/email-verification.service';
import { OpenIdService } from './services/openid.service';
import { TokenService } from './services/token.service';
import { GoogleStrategy, LocalStrategy } from './strategies';

export interface AuthModuleOptions {
  jwtSecret: string;
  jwtExpiresIn?: number;
}
@Global()
@Module({})
export class AuthModule {
  static forRoot(options: AuthModuleOptions): DynamicModule {
    return {
      module: AuthModule,
      imports: [
        TypeOrmModule.forFeature([RefreshTokenEntity, OAuthTempCodeEntity, UserEntity]),
        JwtModule.register({
          secret: options.jwtSecret,
          signOptions: { expiresIn: options.jwtExpiresIn || 3600 },
        }),
        UserModule,
        NotiCoreModule,
      ],
      controllers: [AuthController, OpenIdController],
      providers: [
        AuthService,
        EmailVerificationService,
        OpenIdService,
        TokenService,
        UserRoleToTokenRoleMapper,
        LocalStrategy,
        GoogleStrategy,
        JwtAuthGuard,
        TokenRoleGuard,
      ],
      exports: [
        TypeOrmModule,
        AuthService,
        TokenService,
        UserRoleToTokenRoleMapper,
        JwtAuthGuard,
        TokenRoleGuard,
      ],
    };
  }

  static forFeature(strategies: any[]): DynamicModule {
    return {
      module: AuthModule,
      providers: [...strategies],
      exports: [...strategies],
    };
  }
}
