import { type Observable } from 'rxjs';

import { ApiResponseDto } from '@app/common';
import { Public, UserSession } from '@app/common/decorators';
import type { TokenPayload } from '@app/common/interfaces';
import { JwtAuthGuard } from '@app/module/auth/guards';
import {
  Body,
  Controller,
  Get,
  type MessageEvent,
  Post,
  Query,
  Sse,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { SseTokenResponseDto, TestEmitRequestDTO } from '../dtos';
import { NotiSseService } from '../services/noti-sse.service';
import { SseTokenService } from '../services/sse-token.service';

@ApiTags('Notification / SSE')
@Controller({ path: '/api/notification/sse', version: '1' })
export class NotiSseController {
  constructor(
    private readonly notiSseService: NotiSseService,
    private readonly sseTokenService: SseTokenService,
  ) {}

  @Get('token')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Generate SSE Subscription Token',
    description:
      'Generates a secure token for SSE subscription that includes user context and allowed topics. This token should be used in the SSE endpoint query parameters.',
  })
  @ApiResponse({
    status: 201,
    description: 'SSE token generated successfully',
    type: ApiResponseDto(SseTokenResponseDto),
  })
  async generateSseToken(@UserSession() userSession: TokenPayload) {
    const data = await this.sseTokenService.generateSseToken(userSession.sub);
    return data;
  }

  @Sse()
  @Public() // Ignore Role Guard
  @ApiOperation({
    summary: 'Subscribe to Server-Sent Events',
    description:
      'Establishes a Server-Sent Events connection using a secure SSE token. The token must be obtained from the /token endpoint first.',
  })
  @ApiQuery({
    name: 'token',
    required: true,
    type: String,
    description: 'SSE subscription token obtained from the /token endpoint',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  async sse(@Query('token') token: string): Promise<Observable<MessageEvent>> {
    const tokenPayload = await this.sseTokenService.verifySseToken(token);
    return this.notiSseService.sendMessageToClient(tokenPayload.sub, tokenPayload.allowedTopics);
  }

  @Post('test-emit')
  @ApiBody({ type: TestEmitRequestDTO })
  testEmit(@Body() body: TestEmitRequestDTO) {
    return this.notiSseService.emitToChannel(body.topic, {
      message: 'This is a test message',
    });
  }
}
