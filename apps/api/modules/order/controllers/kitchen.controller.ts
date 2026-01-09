import { Controller, Get, Param, Patch } from '@nestjs/common';

import { OrderStatus } from '../entities/order.entity';
import { KitchenService } from '../services/kitchen.service';

@Controller('api/kitchen')
export class KitchenController {
  constructor(private readonly kitchenService: KitchenService) {}

  // Get all orders that are accepted and need to be prepared
  @Get('queue')
  async getKitchenQueue() {
    return this.kitchenService.getKitchenQueue();
  }

  // Get all orders currently being prepared
  @Get('preparing')
  async getPreparingOrders() {
    return this.kitchenService.getOrdersByStatus(OrderStatus.PREPARING);
  }

  // Get all orders that are ready
  @Get('ready')
  async getReadyOrders() {
    return this.kitchenService.getOrdersByStatus(OrderStatus.READY);
  }

  // Start preparing an order
  @Patch('orders/:id/start-preparing')
  async startPreparing(@Param('id') id: string) {
    return this.kitchenService.startPreparing(id);
  }

  // Mark order as ready
  @Patch('orders/:id/mark-ready')
  async markAsReady(@Param('id') id: string) {
    return this.kitchenService.markAsReady(id);
  }

  // Get all active kitchen orders (accepted, preparing, ready)
  @Get('active-orders')
  async getActiveOrders() {
    return this.kitchenService.getActiveKitchenOrders();
  }
}
