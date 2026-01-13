import { plainToInstance } from 'class-transformer';

import { ApiResponseDto, ResponseBuilder } from '@app/common';
import { UserSession } from '@app/common/decorators';
import type { TokenPayload } from '@app/common/interfaces';
import { JwtAuthGuard } from '@app/module/auth/guards';
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import {
  RegisterDeviceTokenDto,
  RegisterDeviceTokenResponseDto,
  SendFcmDto,
  SendFcmResponseDto,
  SubscribeToTopicDto,
  TopicManagementResponseDto,
  UnsubscribeFromTopicDto,
} from '../dtos';
import { NotiFcmService } from '../services/noti-fcm.service';

@ApiTags('Notification / FCM')
@Controller({ path: '/api/notification/fcm', version: '1' })
export class NotiFcmController {
  constructor(private readonly notiFcmService: NotiFcmService) {}

  @Post('register')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Register Device Token',
    description: 'Register or update FCM device token for the authenticated user.',
  })
  @ApiBody({ type: RegisterDeviceTokenDto })
  @ApiResponse({
    status: 200,
    description: 'Device token registered successfully',
    type: ApiResponseDto(RegisterDeviceTokenResponseDto),
  })
  async registerDeviceToken(
    @Body() registerDto: RegisterDeviceTokenDto,
    @UserSession() userSession: TokenPayload,
  ) {
    const tokenEntity = await this.notiFcmService.registerDeviceToken(userSession.sub, registerDto);

    return ResponseBuilder.createResponse({
      data: plainToInstance(RegisterDeviceTokenResponseDto, tokenEntity, {
        excludeExtraneousValues: true,
      }),
    });
  }

  @Post('send')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Send FCM Notification',
    description:
      'Send a push notification via Firebase Cloud Messaging to a device, topic, or condition.',
  })
  @ApiBody({ type: SendFcmDto })
  @ApiResponse({
    status: 200,
    description: 'Notification sent successfully',
    type: ApiResponseDto(SendFcmResponseDto),
  })
  async sendNotification(
    @Body() sendFcmDto: SendFcmDto,
    @UserSession() _userSession: TokenPayload,
  ): Promise<SendFcmResponseDto> {
    return this.notiFcmService.sendNotification({
      token: sendFcmDto.token,
      topic: sendFcmDto.topic,
      notification: sendFcmDto.notification,
      data: sendFcmDto.data,
    });
  }

  @Post('topic/subscribe')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Subscribe to Topic',
    description: 'Subscribe one or more device tokens to a FCM topic.',
  })
  @ApiBody({ type: SubscribeToTopicDto })
  @ApiResponse({
    status: 200,
    description: 'Subscribed to topic successfully',
    type: ApiResponseDto(TopicManagementResponseDto),
  })
  async subscribeToTopic(
    @Body() subscribeDto: SubscribeToTopicDto,
  ): Promise<TopicManagementResponseDto> {
    return this.notiFcmService.subscribeToTopic(subscribeDto.tokens, subscribeDto.topic);
  }

  @Post('topic/unsubscribe')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Unsubscribe from Topic',
    description: 'Unsubscribe one or more device tokens from a FCM topic.',
  })
  @ApiBody({ type: UnsubscribeFromTopicDto })
  @ApiResponse({
    status: 200,
    description: 'Unsubscribed from topic successfully',
    type: ApiResponseDto(TopicManagementResponseDto),
  })
  async unsubscribeFromTopic(
    @Body() unsubscribeDto: UnsubscribeFromTopicDto,
  ): Promise<TopicManagementResponseDto> {
    return this.notiFcmService.unsubscribeFromTopic(unsubscribeDto.tokens, unsubscribeDto.topic);
  }
}
