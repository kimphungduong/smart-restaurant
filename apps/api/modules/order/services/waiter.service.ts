import { In, Not, Repository } from 'typeorm';

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EventsGateway } from '../../../common/gateways/events.gateway';
import { OrderEntity, OrderStatus } from '../entities/order.entity';
import { OrderItemStatus } from '../entities/order-item.entity';

export interface TableWithOrders {
  tableId: string;
  tableNumber: string;
  activeOrders: OrderEntity[];
  orderCount: number;
  totalAmount: number;
}

@Injectable()
export class WaiterService {
  constructor(
    @InjectRepository(OrderEntity)
    private orderRepository: Repository<OrderEntity>,
    private eventsGateway: EventsGateway,
  ) {}

  // Get all pending orders waiting for waiter acceptance
  async getPendingOrders(): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: { status: OrderStatus.PENDING },
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'ASC' },
    });
  }

  // Get orders by table ID
  async getOrdersByTable(tableId: string): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: { tableId },
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'DESC' },
    });
  }

  // Get orders by status
  async getOrdersByStatus(status: OrderStatus): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: { status },
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'ASC' },
    });
  }

  // Get all active orders (not completed or cancelled)
  async getActiveOrders(): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: {
        status: Not(In([OrderStatus.COMPLETED, OrderStatus.CANCELLED])),
      },
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'ASC' },
    });
  }

  // Update order status
  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.menuItem'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    // Validate status transitions
    if (order.status === OrderStatus.CANCELLED || order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Cannot update a cancelled or completed order');
    }

    // Update items status based on order status change
    if (order.items && order.items.length > 0) {
      if (status === OrderStatus.ACCEPTED) {
        order.items.forEach((item) => {
          if (item.status === OrderItemStatus.PENDING || !item.status) {
            item.status = OrderItemStatus.ACCEPTED;
          }
        });
      } else if (status === OrderStatus.SERVED) {
        order.items.forEach((item) => {
          if (
            item.status !== OrderItemStatus.CANCELLED &&
            item.status !== OrderItemStatus.SERVED
          ) { // Actually COMPLETED is for Orders? OrderItemStatus doesn't list COMPLETED?
            // OrderItemStatus has READY, SERVED. No COMPLETED.
            // But I used COMPLETED in previous code - type error!
            item.status = OrderItemStatus.SERVED;
          }
        });
      } else if (status === OrderStatus.COMPLETED) {
         // OrderStatus.COMPLETED maps to what? Served? or just ignore?
         // Order status can be completed.
         // If Order Completed, Item should be SERVED or something?
         // OrderItemStatus doesn't have COMPLETED.
         // Let's assume Served is final for items.
         order.items.forEach((item) => {
           if (item.status !== OrderItemStatus.CANCELLED) {
             item.status = OrderItemStatus.SERVED; 
           }
         });
      }
    }

    order.status = status;
    const updatedOrder = await this.orderRepository.save(order);

    // Emit WebSocket event based on status
    if (status === OrderStatus.ACCEPTED) {
      // Notify kitchen that order is accepted and ready to prepare
      this.eventsGateway.notifyKitchen('order:accepted', updatedOrder);
    } else if (status === OrderStatus.SERVED) {
      // Notify all that order is served
      this.eventsGateway.notifyOrderUpdate('order:served', updatedOrder);
    }

    return updatedOrder;
  }

  // Reject order with reason
  async rejectOrder(orderId: string, reason?: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.menuItem'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    order.status = OrderStatus.CANCELLED;
    if (reason) {
      order.notes = `Rejected: ${reason}${order.notes ? ` | ${order.notes}` : ''}`;
    }

    const updatedOrder = await this.orderRepository.save(order);

    // Notify customer that order was rejected
    this.eventsGateway.notifyOrderUpdate('order:rejected', {
      ...updatedOrder,
      rejectionReason: reason,
    });

    return updatedOrder;
  }

  // Get all tables with active orders
  async getAssignedTables(): Promise<TableWithOrders[]> {
    const activeOrders = await this.orderRepository.find({
      where: {
        status: Not(In([OrderStatus.COMPLETED, OrderStatus.CANCELLED])),
        tableId: Not(null),
      },
      relations: ['items', 'items.menuItem'],
      order: { createdAt: 'ASC' },
    });

    // Group orders by table
    const tableMap = new Map<string, OrderEntity[]>();
    activeOrders.forEach(order => {
      if (order.tableId) {
        if (!tableMap.has(order.tableId)) {
          tableMap.set(order.tableId, []);
        }
        tableMap.get(order.tableId)!.push(order);
      }
    });

    // Convert to array with computed values
    const tablesWithOrders: TableWithOrders[] = Array.from(tableMap.entries()).map(
      ([tableId, orders]) => {
        const totalAmount = orders.reduce((sum, order) => sum + Number(order.totalAmount), 0);
        return {
          tableId,
          tableNumber: orders[0].tableId.split('-')[0] || tableId, // Extract table number from ID
          activeOrders: orders,
          orderCount: orders.length,
          totalAmount,
        };
      },
    );

    return tablesWithOrders;
  }
}
