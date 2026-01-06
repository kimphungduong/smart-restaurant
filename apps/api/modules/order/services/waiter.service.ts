import { In, Not, Repository } from 'typeorm';

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EventsGateway } from '../../../common/gateways/events.gateway';
import { OrderEntity, OrderStatus } from '../entities/order.entity';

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
      relations: ['items', 'items.menuItem'],
      order: { createdAt: 'ASC' },
    });
  }

  // Get orders by table ID
  async getOrdersByTable(tableId: string): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: { tableId },
      relations: ['items', 'items.menuItem'],
      order: { createdAt: 'DESC' },
    });
  }

  // Get orders by status
  async getOrdersByStatus(status: OrderStatus): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: { status },
      relations: ['items', 'items.menuItem'],
      order: { createdAt: 'ASC' },
    });
  }

  // Get all active orders (not completed or cancelled)
  async getActiveOrders(): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: {
        status: Not(In([OrderStatus.COMPLETED, OrderStatus.CANCELLED])),
      },
      relations: ['items', 'items.menuItem'],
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
}
