import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';

import { CreateOrderDto } from '../dtos/create-order.dto';
import { OrderService } from '../services/order.service';

@Controller('api/order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto);
  }

  /**
   * Get active order for a table
   * Returns the order with items if exists, null if no active order
   */
  @Get('active')
  async getActiveOrderByTable(@Query('tableId') tableId: string) {
    if (!tableId) {
      return { data: null, message: 'No tableId provided' };
    }
    
    const order = await this.orderService.findActiveByTableId(tableId);
    return {
      data: order,
      message: order ? 'Active order found' : 'No active order for this table',
    };
  }

  /**
   * Get order history for a table
   */
  @Get('table/:tableId')
  async getOrdersByTable(@Param('tableId') tableId: string) {
    const orders = await this.orderService.findByTableId(tableId);
    return {
      data: orders,
      message: `Found ${orders.length} orders for table`,
    };
  }

  /**
   * Complete/Close an order (payment done)
   */
  @Post(':id/complete')
  async completeOrder(@Param('id') id: string) {
    const order = await this.orderService.completeOrder(id);
    return {
      data: order,
      message: 'Order completed successfully',
    };
  }

  /**
   * Accept pending items in an order (optionally by batchId)
   */
  @Post(':id/accept-items')
  async acceptItems(
    @Param('id') id: string,
    @Body() body: { batchId?: string },
  ) {
    const order = await this.orderService.acceptItemsBatch(id, body.batchId);
    return {
      data: order,
      message: 'Items accepted successfully',
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  /**
   * Get all orders for management
   */
  @Get()
  async getAllOrders() {
    const orders = await this.orderService.findAll();
    return {
      data: orders,
      message: `Found ${orders.length} orders`,
    };
  }
}
