import { plainToInstance } from 'class-transformer';

import { ApiResponseDto, ResponseBuilder } from '@app/common';
import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { CreateNotificationMessageDto, NotificationMessageResponseDto } from '../dtos';
import { NotificationMessageType } from '../interfaces';
import { NotiMessageService } from '../services';

@ApiTags('Notification / Message')
@Controller({ path: '/api/notification/message', version: '1' })
export class NotiMessageController {
  constructor(private readonly notiMessageService: NotiMessageService) {}

  @Post('create')
  @ApiOperation({
    summary: 'Create Notification Message',
    description: 'Create a notification message using strategy pattern for testing purposes.',
  })
  @ApiBody({ type: CreateNotificationMessageDto })
  @ApiResponse({
    status: 200,
    description: 'Notification message created successfully',
    type: ApiResponseDto(NotificationMessageResponseDto),
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid data or unsupported notification type',
  })
  async createNotificationMessage(@Body() createDto: CreateNotificationMessageDto) {
    const message = this.notiMessageService.createNotification(createDto.type, createDto.data);

    return ResponseBuilder.createResponse({
      data: plainToInstance(NotificationMessageResponseDto, message, {
        excludeExtraneousValues: true,
      }),
    });
  }

  @Get('types')
  @ApiOperation({
    summary: 'Get Supported Types',
    description: 'Get all supported notification message types.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of supported notification types',
    type: ApiResponseDto([String]),
  })
  async getSupportedTypes() {
    const types = this.notiMessageService.getSupportedTypes();

    return ResponseBuilder.createResponse({
      data: types,
    });
  }

  @Get('examples')
  @ApiOperation({
    summary: 'Get Example Data',
    description: 'Get example data for each notification type for testing.',
  })
  @ApiResponse({
    status: 200,
    description: 'Example data for notification types',
  })
  getExamples() {
    const examples = {
      [NotificationMessageType.ORDER_CREATED]: {
        orderId: 'ORD-12345',
        totalAmount: 250000,
      },
      [NotificationMessageType.ORDER_CONFIRMED]: {
        orderId: 'ORD-12345',
        estimatedTime: '30 phút',
      },
      [NotificationMessageType.ORDER_PREPARING]: {
        orderId: 'ORD-12345',
      },
      [NotificationMessageType.ORDER_READY]: {
        orderId: 'ORD-12345',
        tableNumber: 'A5',
      },
      [NotificationMessageType.ORDER_COMPLETED]: {
        orderId: 'ORD-12345',
        totalAmount: 250000,
      },
      [NotificationMessageType.ORDER_CANCELLED]: {
        orderId: 'ORD-12345',
        reason: 'Hết nguyên liệu',
      },
      [NotificationMessageType.PAYMENT_SUCCESS]: {
        orderId: 'ORD-12345',
        amount: 250000,
        paymentMethod: 'MoMo',
      },
      [NotificationMessageType.PAYMENT_FAILED]: {
        orderId: 'ORD-12345',
        amount: 250000,
        reason: 'Số dư không đủ',
      },
      [NotificationMessageType.PAYMENT_REFUNDED]: {
        orderId: 'ORD-12345',
        amount: 250000,
      },
      [NotificationMessageType.PROMOTION_NEW]: {
        title: 'Giảm giá cuối tuần',
        description: 'Giảm 20% tất cả món ăn',
        discountPercent: 20,
        promotionId: 'PROMO-001',
        image: '/images/promotion.jpg',
      },
      [NotificationMessageType.PROMOTION_EXPIRING]: {
        title: 'Giảm giá cuối tuần',
        expiryDate: new Date('2026-01-20'),
        promotionId: 'PROMO-001',
      },
      [NotificationMessageType.MESSAGE_NEW]: {
        senderName: 'Nguyễn Văn A',
        message: 'Xin chào, tôi muốn hỏi về món ăn này',
        messageId: 'MSG-001',
      },
      [NotificationMessageType.MESSAGE_REPLY]: {
        senderName: 'Nhân viên hỗ trợ',
        message: 'Dạ, món này hiện đang có sẵn ạ',
        messageId: 'MSG-002',
      },
      [NotificationMessageType.REMINDER_BOOKING]: {
        bookingTime: new Date('2026-01-15T19:00:00'),
        tableNumber: 'A5',
        bookingId: 'BOOK-001',
      },
      [NotificationMessageType.REMINDER_FEEDBACK]: {
        orderId: 'ORD-12345',
      },
      [NotificationMessageType.NEWSLETTER_GENERAL]: {
        title: 'Món mới trong tuần',
        content: 'Chúng tôi vừa ra mắt các món ăn mới hấp dẫn...',
        newsletterId: 'NEWS-001',
        image: '/images/newsletter.jpg',
      },
      [NotificationMessageType.ADMIN_CUSTOM]: {
        title: 'Thông báo quan trọng',
        body: 'Nhà hàng sẽ nghỉ lễ từ ngày 15/01 đến 17/01',
        image: '/images/announcement.jpg',
        actionUrl: '/announcements/holiday',
      },
    };

    return ResponseBuilder.createResponse({
      data: examples,
    });
  }
}
