import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderEntity, OrderStatus } from '../entities/order.entity';
import { OrderItemEntity } from '../entities/order-item.entity';
import { CreateOrderDto } from '../dtos/create-order.dto';
import { MenuItemEntity } from '../../menu/entities/menu-item.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    @InjectRepository(MenuItemEntity)
    private readonly menuItemRepository: Repository<MenuItemEntity>,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<OrderEntity> {
    const { tableId, items, notes } = createOrderDto;

    const order = new OrderEntity();
    order.tableId = tableId;
    order.notes = notes;
    order.status = OrderStatus.PENDING;
    order.items = [];

    let totalAmount = 0;

    for (const itemDto of items) {
      const menuItem = await this.menuItemRepository.findOneBy({ id: itemDto.itemId });
      if (!menuItem) {
        throw new NotFoundException(`Menu item with ID ${itemDto.itemId} not found`);
      }

      const orderItem = new OrderItemEntity();
      orderItem.menuItemId = menuItem.id;
      orderItem.quantity = itemDto.quantity;
      orderItem.price = itemDto.price; // Use price from DTO to capture historical price (including modifiers)
      orderItem.modifiers = itemDto.modifiers || [];
      orderItem.notes = itemDto.specialInstructions;
      
      // Calculate item total using DTO price (which includes modifiers) * quantity
      // Assuming frontend sends unit price including modifiers
      // Or we should recalculate here for security? 
      // For now, let's recalculate base price + modifiers to be safe, but the DTO has price. 
      // Let's trust DTO price for this exercise but normally should verify.
      // Wait, let's just use the DTO price (unit price) * quantity for total.
      
      // Better verification:
      let itemUnitPrice = Number(menuItem.price);
      if (itemDto.modifiers) {
         itemDto.modifiers.forEach(mod => {
            itemUnitPrice += Number(mod.priceAdjustment);
         });
      }
      
      orderItem.price = itemUnitPrice; // Corrected price
      const itemTotal = itemUnitPrice * itemDto.quantity;
      totalAmount += itemTotal;

      order.items.push(orderItem);
    }

    order.totalAmount = totalAmount;

    return this.orderRepository.save(order);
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
