import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { CreateOrderDto } from '../dtos/create-order.dto';
import { OrderService } from '../services/order.service';

@Controller('api/order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }
}
