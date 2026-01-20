import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EventsGateway } from '../../common/gateways/events.gateway';
import { MenuItemEntity } from '../menu/entities/menu-item.entity';
import { ReviewEntity } from '../review/entities/review.entity';
import { PaymentModule } from '../payment/payment.module';
import { TableModule } from '../table/table.module';
import { BillController } from './controllers/bill.controller';
import { CustomerOrderController } from './controllers/customer-order.controller';
import { KitchenController } from './controllers/kitchen.controller';
import { OrderController } from './controllers/order.controller';
import { WaiterController } from './controllers/waiter.controller';
import { BillEntity } from './entities/bill.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { OrderEntity } from './entities/order.entity';
import { BillService } from './services/bill.service';
import { KitchenService } from './services/kitchen.service';
import { OrderItemService } from './services/order-item.service';
import { OrderService } from './services/order.service';
import { WaiterService } from './services/waiter.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrderEntity,
      OrderItemEntity,
      MenuItemEntity,
      BillEntity,
      ReviewEntity,
    ]),
    TableModule,
    forwardRef(() => PaymentModule),
  ],

  controllers: [
    OrderController,
    CustomerOrderController,
    WaiterController,
    KitchenController,
    BillController,
  ],
  providers: [
    OrderService,
    WaiterService,
    KitchenService,
    BillService,
    OrderItemService,
    EventsGateway,
  ],
  exports: [OrderService, BillService, OrderItemService],

})
export class OrderModule {}
