import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ResponseBuilder, TokenPayload, UserSession } from '@app/common';
import { JwtAuthGuard } from '@app/module/auth/guards';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';

import { OrderEntity, OrderStatus } from '../entities/order.entity';
import { BillEntity } from '../entities/bill.entity';
import { ReviewEntity } from '../../review/entities/review.entity';

@ApiTags('Customer Orders')
@Controller('api/customer/orders')
export class CustomerOrderController {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    @InjectRepository(BillEntity)
    private readonly billRepository: Repository<BillEntity>,
    @InjectRepository(ReviewEntity)
    private readonly reviewRepository: Repository<ReviewEntity>,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get customer order history' })
  @ApiBearerAuth()
  async getMyOrders(@UserSession() user: TokenPayload) {
    const orders = await this.orderRepository.find({
      where: { userId: user.sub },
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'DESC' },
    });

    // Fetch bill information and review status for completed orders
    const ordersWithDetails = await Promise.all(
      orders.map(async (order) => {
        let billInfo = null;
        let hasReviewed = false;

        if (order.status === OrderStatus.COMPLETED) {
          // Check for bill
          const bill = await this.billRepository.findOne({
            where: { orderId: order.id },
          });
          if (bill) {
            billInfo = {
              paymentMethod: bill.paymentMethod,
              subtotal: bill.subtotal,
              tax: bill.tax,
              discount: bill.discount,
              total: bill.total,
              paidAt: bill.paidAt,
            };
          }

          // Check if order has been reviewed
          const reviewCount = await this.reviewRepository.count({
            where: { orderId: order.id },
          });
          hasReviewed = reviewCount > 0;
        }

        return {
          ...order,
          bill: billInfo,
          hasReviewed,
        };
      })
    );

    return ResponseBuilder.createResponse({ data: ordersWithDetails });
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
      relations: ['items', 'items.menuItem', 'table'],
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
      relations: ['items', 'items.menuItem', 'table'],
    });

    if (!order) {
      return ResponseBuilder.createResponse({
        statusCode: 404,
        message: 'Order not found',
        data: null,
      });
    }

    // Fetch bill if order is completed
    let billInfo = null;
    if (order.status === OrderStatus.COMPLETED) {
      const bill = await this.billRepository.findOne({
        where: { orderId: order.id },
      });
      if (bill) {
        billInfo = {
          paymentMethod: bill.paymentMethod,
          subtotal: bill.subtotal,
          tax: bill.tax,
          discount: bill.discount,
          total: bill.total,
          paidAt: bill.paidAt,
        };
      }
    }

    return ResponseBuilder.createResponse({ 
      data: { ...order, bill: billInfo } 
    });
  }
}

