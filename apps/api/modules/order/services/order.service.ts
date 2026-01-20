import { v4 as uuidv4 } from 'uuid';

import { Repository } from 'typeorm';
import { Between } from 'typeorm';

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EventsGateway } from '../../../common/gateways/events.gateway';
import { MenuItemEntity } from '../../menu/entities/menu-item.entity';
import { CreateOrderDto } from '../dtos/create-order.dto';
import { OrderItemEntity, OrderItemStatus } from '../entities/order-item.entity';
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
    const { tableId, items, notes, userId } = createOrderDto;

    let order: OrderEntity | null = null;
    let isExistingOrder = false;

    // 1. Check if there's an existing active order for this table (only if tableId is provided)
    // Allow appending to orders in all active states (until COMPLETED or CANCELLED)
    if (tableId) {
      order = await this.orderRepository.findOne({
        where: [
          { tableId, status: OrderStatus.PENDING },
          { tableId, status: OrderStatus.ACCEPTED },
          { tableId, status: OrderStatus.PREPARING },
          { tableId, status: OrderStatus.READY },
          { tableId, status: OrderStatus.SERVED },
        ],
        relations: ['items', 'table'],
      });

      if (order) {
        isExistingOrder = true;
        console.log(`📝 Appending items to existing order ${order.id} for table ${tableId}`);
      }
    }

    if (!order) {
      // Create new order if none exists
      order = new OrderEntity();
      order.tableId = tableId || null;
      order.userId = userId || null; // Link order to customer
      order.notes = notes;
      order.status = OrderStatus.PENDING;
      order.items = [];
      order.totalAmount = 0;
      console.log(
        `🆕 Creating new order for table ${tableId || 'no table'}, userId: ${userId || 'guest'}`,
      );
    } else {
      // If appending to existing order, append notes if provided
      if (notes) {
        order.notes = order.notes ? `${order.notes}\n${notes}` : notes;
      }
    }

    let additionalAmount = 0;
    const batchId = uuidv4(); // Create unique batch ID for this order submission
    const newItems: OrderItemEntity[] = [];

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
      orderItem.status = OrderItemStatus.PENDING; // New items start as PENDING
      orderItem.batchId = batchId; // Group items by batch

      // Calculate total for this item set
      additionalAmount += itemUnitPrice * itemDto.quantity;

      // Add to order items
      if (!order.items) {
        order.items = [];
      }
      order.items.push(orderItem);
      newItems.push(orderItem);
    }

    console.log(`📦 Created batch ${batchId} with ${newItems.length} items`);

    // Update total amount
    order.totalAmount = Number(order.totalAmount) + additionalAmount;

    const savedOrder = await this.orderRepository.save(order);

    // Load order with full relations before emitting event
    const orderWithRelations = await this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['items', 'items.menuItem', 'table'],
    });

    // Get pending items info for the notification
    const pendingItems = orderWithRelations.items.filter(
      item => item.status === OrderItemStatus.PENDING,
    );

    // Notify waiters - always send as new items to confirm
    console.log(
      `🔔 Notifying waiters: order:items-pending for order ${orderWithRelations.id} with ${pendingItems.length} pending items`,
    );
    this.eventsGateway.notifyWaiters('order:items-pending', {
      order: orderWithRelations,
      batchId,
      pendingItems,
      isNewOrder: !isExistingOrder,
    });

    return orderWithRelations;
  }

  /**
   * Accept pending items in a batch
   */
  async acceptItemsBatch(orderId: string, batchId?: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.menuItem', 'table'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    // Update items status to ACCEPTED
    for (const item of order.items) {
      if (item.status === OrderItemStatus.PENDING) {
        if (!batchId || item.batchId === batchId) {
          item.status = OrderItemStatus.ACCEPTED;
        }
      }
    }

    // Update order status logic
    // If order was PENDING, it becomes ACCEPTED
    // If order was READY or SERVED (but has new accepted items), it reverts to ACCEPTED to go back to kitchen queue
    if (
      order.status === OrderStatus.PENDING || 
      order.status === OrderStatus.READY || 
      order.status === OrderStatus.SERVED
    ) {
      order.status = OrderStatus.ACCEPTED;
      // Update the order's updatedAt timestamp manually to ensure it triggers
      order.updatedAt = new Date();
    }

    const savedOrder = await this.orderRepository.save(order);

    // Notify about accepted items
    console.log(`✅ Items accepted for order ${orderId}, status updated to ${savedOrder.status}`);
    
    // Notify waiters
    this.eventsGateway.notifyWaiters('order:items-accepted', savedOrder);
    
    // Notify kitchen - sending 'order:accepted' will trigger them to refresh queue
    // Use timeout to ensure database transaction is complete before kitchen fetches
    setTimeout(() => {
      this.eventsGateway.notifyKitchen('order:accepted', savedOrder);
    }, 500);

    return savedOrder;
  }

  /**
   * Find active order for a table (PENDING, ACCEPTED, PREPARING, READY, SERVED)
   * Returns null if no active order exists
   */
  async findActiveByTableId(tableId: string): Promise<OrderEntity | null> {
    const order = await this.orderRepository.findOne({
      where: [
        { tableId, status: OrderStatus.PENDING },
        { tableId, status: OrderStatus.ACCEPTED },
        { tableId, status: OrderStatus.PREPARING },
        { tableId, status: OrderStatus.READY },
        { tableId, status: OrderStatus.SERVED },
      ],
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'DESC' },
    });

    return order;
  }

  /**
   * Close/Complete an order for a table (when payment is done)
   */
  async completeOrder(orderId: string): Promise<OrderEntity> {
    const order = await this.findOne(orderId);
    order.status = OrderStatus.COMPLETED;
    return this.orderRepository.save(order);
  }

  /**
   * Get all orders for a table (history)
   */
  async findByTableId(tableId: string): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: { tableId },
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items', 'items.menuItem', 'table'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return order;
  }

  /**
   * Get all orders (for management)
   */
  async findAll(): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      relations: ['items', 'items.menuItem', 'table'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get completed orders within date range with items and menu items
   */
  async getCompletedOrdersInDateRange(startDate: Date, endDate: Date): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: {
        status: OrderStatus.COMPLETED,
        createdAt: Between(startDate, endDate),
      },
      relations: ['items', 'items.menuItem'],
    });
  }

  /**
   * Get all orders within date range
   */
  async getOrdersInDateRange(startDate: Date, endDate: Date): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      where: {
        createdAt: Between(startDate, endDate),
      },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Count orders within date range
   */
  async countOrdersInDateRange(startDate: Date, endDate: Date): Promise<number> {
    return this.orderRepository.count({
      where: {
        createdAt: Between(startDate, endDate),
      },
    });
  }

  /**
   * Count completed orders within date range
   */
  async countCompletedOrdersInDateRange(startDate: Date, endDate: Date): Promise<number> {
    return this.orderRepository.count({
      where: {
        status: OrderStatus.COMPLETED,
        createdAt: Between(startDate, endDate),
      },
    });
  }

  /**
   * Get recent orders with table relation
   */
  async getRecentOrders(limit: number = 5): Promise<OrderEntity[]> {
    return this.orderRepository.find({
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['table'],
    });
  }

  /**
   * Get order status distribution within date range
   */
  async getOrderStatusDistribution(
    startDate: Date,
    endDate: Date,
  ): Promise<Array<{ name: string; value: number }>> {
    const statusCounts = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('order.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy('order.status')
      .getRawMany();

    return statusCounts.map(item => ({
      name: item.status,
      value: parseInt(item.count),
    }));
  }
}
