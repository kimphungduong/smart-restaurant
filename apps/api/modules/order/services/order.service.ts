import { Repository } from 'typeorm';

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EventsGateway } from '../../../common/gateways/events.gateway';
import { MenuItemEntity } from '../../menu/entities/menu-item.entity';
import { CreateOrderDto } from '../dtos/create-order.dto';
import { OrderItemEntity } from '../entities/order-item.entity';
import { OrderEntity, OrderStatus } from '../entities/order.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    @InjectRepository(MenuItemEntity)
    private readonly menuItemRepository: Repository<MenuItemEntity>,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<OrderEntity> {
    const { tableId, items, notes } = createOrderDto;

    // 1. Check if there's an existing active order for this table
    // Only append to orders that are in early stages (PENDING, ACCEPTED, PREPARING)
    let order = await this.orderRepository.findOne({
      where: [
        { tableId, status: OrderStatus.PENDING },
        { tableId, status: OrderStatus.ACCEPTED },
        { tableId, status: OrderStatus.PREPARING },
      ],
      relations: ['items'],
    });

    if (!order) {
      // Create new order if none exists
      order = new OrderEntity();
      order.tableId = tableId;
      order.notes = notes;
      order.status = OrderStatus.PENDING;
      order.items = [];
      order.totalAmount = 0;
    } else {
      // If appending to existing order, append notes if provided
      if (notes) {
        order.notes = order.notes ? `${order.notes}\n${notes}` : notes;
      }
    }

    let additionalAmount = 0;

    for (const itemDto of items) {
      const menuItem = await this.menuItemRepository.findOneBy({ id: itemDto.itemId });
      if (!menuItem) {
        throw new NotFoundException(`Menu item with ID ${itemDto.itemId} not found`);
      }

      const orderItem = new OrderItemEntity();
      orderItem.menuItemId = menuItem.id;
      orderItem.quantity = itemDto.quantity;
      // Calculate unit price with modifiers
      let itemUnitPrice = Number(menuItem.price);
      if (itemDto.modifiers) {
        itemDto.modifiers.forEach(mod => {
          itemUnitPrice += Number(mod.priceAdjustment);
        });
      }

      orderItem.price = itemUnitPrice;
      orderItem.modifiers = itemDto.modifiers || [];
      orderItem.notes = itemDto.specialInstructions;

      // Calculate total for this item set
      additionalAmount += itemUnitPrice * itemDto.quantity;

      // Add to order items
      if (!order.items) {
        order.items = [];
      }
      order.items.push(orderItem);
    }

    // Update total amount
    order.totalAmount = Number(order.totalAmount) + additionalAmount;

    const savedOrder = await this.orderRepository.save(order);

    // Load order with full relations before emitting event
    const orderWithRelations = await this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['items', 'items.menuItem'],
    });

    // Notify waiters about new order
    this.eventsGateway.notifyWaiters('order:new', orderWithRelations);

    return orderWithRelations;
  }

  async findOne(id: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items', 'items.menuItem'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return order;
  }
}
