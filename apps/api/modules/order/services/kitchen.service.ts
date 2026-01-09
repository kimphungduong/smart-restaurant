import { In, Repository } from 'typeorm';

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EventsGateway } from '../../../common/gateways/events.gateway';
import { OrderEntity, OrderStatus } from '../entities/order.entity';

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
      relations: ['items', 'items.menuItem'],
      order: { createdAt: 'ASC' },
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

  // Get all active kitchen orders (accepted, preparing, ready)
  async getActiveKitchenOrders(): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: {
        status: In([OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.READY]),
      },
      relations: ['items', 'items.menuItem'],
      order: { createdAt: 'ASC' },
    });
  }

  // Start preparing an order
  async startPreparing(orderId: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.menuItem'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    if (order.status !== OrderStatus.ACCEPTED) {
      throw new BadRequestException('Only accepted orders can be prepared');
    }

    order.status = OrderStatus.PREPARING;
    const updatedOrder = await this.orderRepository.save(order);

    // Notify all parties that kitchen started preparing
    this.eventsGateway.notifyOrderUpdate('order:preparing', updatedOrder);

    return updatedOrder;
  }

  // Mark order as ready
  async markAsReady(orderId: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.menuItem'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    if (order.status !== OrderStatus.PREPARING) {
      throw new BadRequestException('Only preparing orders can be marked as ready');
    }

    order.status = OrderStatus.READY;
    const updatedOrder = await this.orderRepository.save(order);

    // Notify waiters that order is ready to be served
    this.eventsGateway.notifyWaiters('order:ready', updatedOrder);
    // Also notify general update
    this.eventsGateway.notifyOrderUpdate('order:ready', updatedOrder);

    return updatedOrder;
  }
}
