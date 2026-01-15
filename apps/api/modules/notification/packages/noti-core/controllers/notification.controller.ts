import { plainToInstance } from 'class-transformer';

import { ApiResponseDto, ResponseBuilder, TokenPayload, UserSession } from '@app/common';
import { JwtAuthGuard } from '@app/module/auth/guards';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { NotificationListQueryDto, NotificationResponseDto, SendNotificationDto } from '../dtos';
import { NotificationQueryService } from '../services/notification-query.service';
import { NotificationSenderService } from '../services/notification-sender.service';

@ApiTags('Notifications')
@Controller({ path: '/api/notifications', version: '1' })
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationController {
  constructor(
    private readonly notificationSenderService: NotificationSenderService,
    private readonly notificationQueryService: NotificationQueryService,
  ) {}

  @Post('send')
  @ApiOperation({
    summary: 'Send notification to user',
    description: 'Create and send notification through enabled channels',
  })
  @ApiResponse({
    status: 201,
    description: 'Notification sent successfully',
    type: ApiResponseDto(NotificationResponseDto),
  })
  async send(@Body() dto: SendNotificationDto) {
    const notification = await this.notificationSenderService.send({
      userId: dto.userId,
      type: dto.type,
      data: dto.data,
      channels: dto.channels,
    });

    return ResponseBuilder.createResponse({
      data: plainToInstance(NotificationResponseDto, notification, {
        excludeExtraneousValues: true,
      }),
    });
  }

  @Get()
  @ApiOperation({
    summary: 'Get notifications for current user',
    description: 'List all notifications with pagination and filters',
  })
  @ApiResponse({
    status: 200,
    description: 'Notifications retrieved successfully',
  })
  async list(@UserSession() userSession: TokenPayload, @Query() query: NotificationListQueryDto) {
    const { items, total } = await this.notificationQueryService.list(userSession.sub, {
      page: query.page,
      limit: query.limit,
      isRead: query.isRead,
      type: query.type,
    });

    return ResponseBuilder.createPaginatedResponse({
      data: plainToInstance(NotificationResponseDto, items, {
        excludeExtraneousValues: true,
      }),
      currentPage: query.page || 1,
      itemsPerPage: query.limit || 20,
      totalItems: total,
    });
  }

  @Get('unread-count')
  @ApiOperation({
    summary: 'Get unread notification count',
    description: 'Get the number of unread notifications for current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Unread count retrieved successfully',
  })
  async getUnreadCount(@UserSession() userSession: TokenPayload) {
    const count = await this.notificationQueryService.getUnreadCount(userSession.sub);

    return ResponseBuilder.createResponse({
      data: { count },
    });
  }

  @Patch(':id/read')
  @ApiOperation({
    summary: 'Mark notification as read',
    description: 'Mark a specific notification as read',
  })
  @ApiResponse({
    status: 200,
    description: 'Notification marked as read',
    type: ApiResponseDto(NotificationResponseDto),
  })
  async markAsRead(@UserSession() userSession: TokenPayload, @Param('id') notificationId: string) {
    const notification = await this.notificationQueryService.markAsRead(
      userSession.sub,
      notificationId,
    );

    return ResponseBuilder.createResponse({
      data: plainToInstance(NotificationResponseDto, notification, {
        excludeExtraneousValues: true,
      }),
    });
  }

  @Patch('read-all')
  @ApiOperation({
    summary: 'Mark all notifications as read',
    description: 'Mark all unread notifications as read for current user',
  })
  @ApiResponse({
    status: 200,
    description: 'All notifications marked as read',
  })
  async markAllAsRead(@UserSession() userSession: TokenPayload) {
    await this.notificationQueryService.markAllAsRead(userSession.sub);

    return ResponseBuilder.createResponse({
      message: 'All notifications marked as read',
      data: null,
    });
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete notification',
    description: 'Soft delete a specific notification',
  })
  @ApiResponse({
    status: 200,
    description: 'Notification deleted successfully',
  })
  async delete(@UserSession() userSession: TokenPayload, @Param('id') notificationId: string) {
    await this.notificationQueryService.delete(userSession.sub, notificationId);

    return ResponseBuilder.createResponse({
      message: 'Notification deleted successfully',
      data: null,
    });
  }

  @Delete()
  @ApiOperation({
    summary: 'Delete all notifications',
    description: 'Soft delete all notifications for current user',
  })
  @ApiResponse({
    status: 200,
    description: 'All notifications deleted successfully',
  })
  async deleteAll(@UserSession() userSession: TokenPayload) {
    await this.notificationQueryService.deleteAll(userSession.sub);

    return ResponseBuilder.createResponse({
      message: 'All notifications deleted successfully',
      data: null,
    });
  }
}
