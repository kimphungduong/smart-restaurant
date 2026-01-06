import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EventsGateway } from '../../common/gateways/events.gateway';
import { MenuItemEntity } from '../menu/entities/menu-item.entity';
import { KitchenController } from './controllers/kitchen.controller';
import { OrderController } from './controllers/order.controller';
import { WaiterController } from './controllers/waiter.controller';
import { OrderItemEntity } from './entities/order-item.entity';
import { OrderEntity } from './entities/order.entity';
import { KitchenService } from './services/kitchen.service';
import { OrderService } from './services/order.service';
import { WaiterService } from './services/waiter.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrderEntity, OrderItemEntity, MenuItemEntity])],
  controllers: [OrderController, WaiterController, KitchenController],
  providers: [OrderService, WaiterService, KitchenService, EventsGateway],
})
export class OrderModule {}
