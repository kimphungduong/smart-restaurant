import { Strategy } from 'passport-local';

import { PasswordHash } from '@app/common';
import { UserService } from '@app/module/user';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userService: UserService) {
    super();
  }

  async validate(username: string, password: string): Promise<any> {
    if (!username || !password) {
      throw new UnauthorizedException('Username and password are required');
    }

    const user = await this.userService.findByUsernameOrEmail(username);

    if (!user || !(user as any).password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = this.comparePasswords(password, (user as any).password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if email is verified
    if (!user.emailVerified) {
      throw new UnauthorizedException('Please verify your email before logging in');
    }

    return user;
  }

  private comparePasswords(plainPassword: string, hashedPassword: string): boolean {
    return PasswordHash.comparePassword(plainPassword, hashedPassword);
  }
}
