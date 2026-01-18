import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';

import { ApplyDiscountDto } from '../dtos/apply-discount.dto';
import { CreateBillDto } from '../dtos/create-bill.dto';
import { ProcessPaymentDto } from '../dtos/process-payment.dto';
import { BillService } from '../services/bill.service';

@Controller('api/bill')
export class BillController {
  constructor(private readonly billService: BillService) {}

  // Create a bill for an order
  @Post()
  async createBill(@Body() createBillDto: CreateBillDto) {
    return this.billService.createBill(createBillDto);
  }

  // Get bill by ID
  @Get(':id')
  async getBillById(@Param('id') id: string) {
    return this.billService.getBillById(id);
  }

  // Get bill by order ID
  @Get('order/:orderId')
  async getBillByOrderId(@Param('orderId') orderId: string) {
    return this.billService.getBillByOrderId(orderId);
  }

  // Get bills by table ID
  @Get('table/:tableId')
  async getBillsByTable(@Param('tableId') tableId: string) {
    return this.billService.getBillsByTable(tableId);
  }

  // Apply discount to bill
  @Patch(':id/discount')
  async applyDiscount(@Param('id') id: string, @Body() applyDiscountDto: ApplyDiscountDto) {
    return this.billService.applyDiscount(id, applyDiscountDto);
  }

  // Process payment
  @Patch(':id/payment')
  async processPayment(@Param('id') id: string, @Body() processPaymentDto: ProcessPaymentDto) {
    return this.billService.processPayment(id, processPaymentDto.paymentMethod);
  }

  // Confirm payment (Waiter)
  @Post(':id/confirm-payment')
  async confirmPayment(@Param('id') id: string) {
    return this.billService.confirmPayment(id);
  }

  // Get all bills
  @Get()
  async getAllBills() {
    return this.billService.getAllBills();
  }

  // Get pending bills
  @Get('status/pending')
  async getPendingBills() {
    return this.billService.getPendingBills();
  }
}
