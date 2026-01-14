import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { SseTokenResponseDto } from '../dtos/sse-token.dto';
import type { SseTokenPayload } from '../interfaces/sse-token.interface';

@Injectable()
export class SseTokenService {
  private readonly logger = new Logger(SseTokenService.name);
  private readonly SSE_TOKEN_EXPIRES_IN = 300; // 5 minutes

  constructor(private readonly jwtService: JwtService) {}

  /**
   * Generate SSE subscription token with user context and allowed topics
   */
  async generateSseToken(userId: string): Promise<SseTokenResponseDto> {
    const allowedTopics = await this.getAvailableTopics(userId); // TODO: Fetch the valid topics from settings

    const payload: SseTokenPayload = {
      sub: userId,
      allowedTopics,
    };

    const token = await this.jwtService.signAsync(payload, {
      expiresIn: this.SSE_TOKEN_EXPIRES_IN,
    });

    return {
      token,
      expiresIn: this.SSE_TOKEN_EXPIRES_IN,
      allowedTopics,
    };
  }

  /**
   * Verify and decode SSE token
   */
  async verifySseToken(token: string): Promise<SseTokenPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<SseTokenPayload>(token);

      // Validate token structure
      if (!payload.sub || !payload.allowedTopics) {
        throw new UnauthorizedException('Invalid SSE token structure');
      }

      return payload;
    } catch (error) {
      this.logger.error(`SSE token verification failed: ${error.message}`);
      throw new UnauthorizedException('Invalid or expired SSE token');
    }
  }

  /**
   * TODO: Get list of available topics for a user
   */
  async getAvailableTopics(_userId: string): Promise<string[]> {
    // This should be based on user roles/permissions
    return Promise.resolve([
      'user-updates',
      'system-alerts',
      'notifications',
      'chat-messages',
      'order-updates',
      'security-alerts',
    ]);
  }
}
