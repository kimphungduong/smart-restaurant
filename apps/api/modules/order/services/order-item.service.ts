import { In, Repository } from 'typeorm';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { OrderItemEntity } from '../entities/order-item.entity';

@Injectable()
export class OrderItemService {
  constructor(
    @InjectRepository(OrderItemEntity)
    private readonly orderItemRepository: Repository<OrderItemEntity>,
  ) {}

  /**
   * Count order items by order IDs
   */
  async countOrderItemsByOrderIds(orderIds: string[]): Promise<number> {
    if (orderIds.length === 0) return 0;
    return this.orderItemRepository.count({
      where: { orderId: In(orderIds) },
    });
  }

  /**
   * Get order items by order IDs with menu item relations
   */
  async getOrderItemsByOrderIds(orderIds: string[]): Promise<OrderItemEntity[]> {
    if (orderIds.length === 0) return [];
    return this.orderItemRepository.find({
      where: { orderId: In(orderIds) },
      relations: ['menuItem'],
    });
  }
}
