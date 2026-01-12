import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ResponseBuilder, TokenPayload, UserSession } from '@app/common';
import { JwtAuthGuard } from '@app/module/auth/guards';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';

import { OrderEntity, OrderStatus } from '../entities/order.entity';

@ApiTags('Customer Orders')
@Controller('api/customer/orders')
export class CustomerOrderController {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get customer order history' })
  @ApiBearerAuth()
  async getMyOrders(@UserSession() user: TokenPayload) {
    const orders = await this.orderRepository.find({
      where: { userId: user.sub },
      relations: ['items', 'items.menuItem'],
      order: { createdAt: 'DESC' },
    });

    return ResponseBuilder.createResponse({ data: orders });
  }

  @Get('active')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get active orders for customer' })
  @ApiBearerAuth()
  async getActiveOrders(@UserSession() user: TokenPayload) {
    const orders = await this.orderRepository.find({
      where: {
        userId: user.sub,
        status: In([
          OrderStatus.PENDING,
          OrderStatus.ACCEPTED,
          OrderStatus.PREPARING,
          OrderStatus.READY,
        ]),
      },
      relations: ['items', 'items.menuItem'],
      order: { createdAt: 'DESC' },
    });

    return ResponseBuilder.createResponse({ data: orders });
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get single order detail' })
  @ApiBearerAuth()
  async getOrderDetail(
    @UserSession() user: TokenPayload,
    @Param('id') id: string,
  ) {
    const order = await this.orderRepository.findOne({
      where: { id, userId: user.sub },
      relations: ['items', 'items.menuItem'],
    });

    if (!order) {
      return ResponseBuilder.createResponse({
        statusCode: 404,
        message: 'Order not found',
        data: null,
      });
    }

    return ResponseBuilder.createResponse({ data: order });
  }
}
