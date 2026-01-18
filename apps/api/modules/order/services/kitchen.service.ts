import { In, Repository } from 'typeorm';

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EventsGateway } from '../../../common/gateways/events.gateway';
import { OrderEntity, OrderStatus } from '../entities/order.entity';
import { OrderItemStatus } from '../entities/order-item.entity';

@Injectable()
export class KitchenService {
  constructor(
    @InjectRepository(OrderEntity)
    private orderRepository: Repository<OrderEntity>,
    private eventsGateway: EventsGateway,
  ) {}

  // Get kitchen queue (accepted orders waiting to be prepared)
  async getKitchenQueue(): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: { status: OrderStatus.ACCEPTED },
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'ASC' },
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

  // Get all active kitchen orders (accepted, preparing, ready)
  async getActiveKitchenOrders(): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: {
        status: In([OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.READY]),
      },
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'ASC' },
    });
  }

  // Start preparing an order
  async startPreparing(orderId: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.menuItem', 'table'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    if (order.status !== OrderStatus.ACCEPTED && order.status !== OrderStatus.PREPARING) {
      throw new BadRequestException('Only accepted or preparing orders can be updated');
    }

    // Update accepted items to preparing
    let hasUpdates = false;
    order.items.forEach(item => {
      if (item.status === OrderItemStatus.ACCEPTED) {
        item.status = OrderItemStatus.PREPARING;
        hasUpdates = true;
      }
    });

    // If order was ACCEPTED, move to PREPARING. If already PREPARING, stay PREPARING.
    order.status = OrderStatus.PREPARING;
    
    // We need to save items too. TypeORM cascading should handle this if set up, 
    // but explicit save of order with cascade enabled on items relation is key.
    // OrderEntity usually has @OneToMany(..., { cascade: true })
    const updatedOrder = await this.orderRepository.save(order);

    // Notify all parties that kitchen started preparing
    this.eventsGateway.notifyOrderUpdate('order:preparing', updatedOrder);

    return updatedOrder;
  }

  // Mark order (or items) as ready
  async markAsReady(orderId: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.menuItem', 'table'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    if (order.status !== OrderStatus.PREPARING && order.status !== OrderStatus.ACCEPTED) {
      throw new BadRequestException('Only preparing orders can be marked as ready');
    }

    // Update PREPARING items to READY
    order.items.forEach(item => {
      if (item.status === OrderItemStatus.PREPARING) {
        item.status = OrderItemStatus.READY;
      }
    });

    // Check if any items are still active (Pending, Accepted, Preparing)
    const hasActiveItems = order.items.some(item => 
      [OrderItemStatus.PENDING, OrderItemStatus.ACCEPTED, OrderItemStatus.PREPARING].includes(item.status)
    );

    if (!hasActiveItems) {
      order.status = OrderStatus.READY;
    }
    // Else: keep status as is (likely PREPARING or ACCEPTED)

    const updatedOrder = await this.orderRepository.save(order);

    // Notify waiters that order is ready to be served
    this.eventsGateway.notifyWaiters('order:ready', updatedOrder);
    // Also notify general update
    this.eventsGateway.notifyOrderUpdate('order:ready', updatedOrder);

    return updatedOrder;
  }
}
