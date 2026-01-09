import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';

import { UpdateOrderStatusDto } from '../dtos/update-order-status.dto';
import { OrderStatus } from '../entities/order.entity';
import { TableWithOrders, WaiterService } from '../services/waiter.service';

@Controller('api/waiter')
export class WaiterController {
  constructor(private readonly waiterService: WaiterService) {}

  // Get all pending orders waiting for waiter acceptance
  @Get('pending-orders')
  async getPendingOrders() {
    return this.waiterService.getPendingOrders();
  }

  // Get orders by table ID
  @Get('orders-by-table/:tableId')
  async getOrdersByTable(@Param('tableId') tableId: string) {
    return this.waiterService.getOrdersByTable(tableId);
  }

  // Accept order - change status from PENDING to ACCEPTED
  @Patch('orders/:id/accept')
  async acceptOrder(@Param('id') id: string) {
    return this.waiterService.updateOrderStatus(id, OrderStatus.ACCEPTED);
  }

  // Reject order - change status to CANCELLED
  @Patch('orders/:id/reject')
  async rejectOrder(@Param('id') id: string, @Body() body: { reason?: string }) {
    return this.waiterService.rejectOrder(id, body.reason);
  }

  // Mark order as served
  @Patch('orders/:id/served')
  async markAsServed(@Param('id') id: string) {
    return this.waiterService.updateOrderStatus(id, OrderStatus.SERVED);
  }

  // Get orders that are ready to be served
  @Get('ready-orders')
  async getReadyOrders() {
    return this.waiterService.getOrdersByStatus(OrderStatus.READY);
  }

  // Get all active orders (not completed or cancelled)
  @Get('active-orders')
  async getActiveOrders() {
    return this.waiterService.getActiveOrders();
  }

  // Get all tables with active orders
  @Get('assigned-tables')
  async getAssignedTables(): Promise<TableWithOrders[]> {
    return this.waiterService.getAssignedTables();
  }
}
