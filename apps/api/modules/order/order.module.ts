import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderController } from './controllers/order.controller';
import { OrderEntity } from './entities/order.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { OrderService } from './services/order.service';
import { MenuItemEntity } from '../menu/entities/menu-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrderEntity, OrderItemEntity, MenuItemEntity])],
  controllers: [OrderController],
  providers: [OrderService],
})
export class OrderModule {}
