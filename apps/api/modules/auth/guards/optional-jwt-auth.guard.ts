import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';

import { TokenService } from '../services/token.service';

/**
 * Optional JWT Auth Guard
 * - If token is provided and valid: attach user to request
 * - If token is not provided or invalid: allow access as guest (no user attached)
 * This is useful for endpoints that work for both authenticated users and guests
 */
@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(OptionalJwtAuthGuard.name);

  constructor(private readonly tokenService: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    // No auth header - allow as guest
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      this.logger.debug('No auth token provided - allowing as guest');
      return true;
    }

    const token = authHeader.substring(7);

    try {
      const payload = await this.tokenService.verifyAccessToken(token);
      request.accessTokenJWT = token;
      request.userSession = payload;
      this.logger.debug(`Authenticated user: ${payload.sub}`);
    } catch (error) {
      // Token invalid - still allow as guest, just don't attach user
      this.logger.debug('Invalid token provided - allowing as guest:', error.message);
    }

    return true;
  }
}
