import { Repository } from 'typeorm';
import { Between } from 'typeorm';

import { BadRequestException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EventsGateway } from '../../../common/gateways/events.gateway';
import { TableService } from '../../table/services/table.service';
import { PaymentService } from '../../payment/services/payment.service';
import { ApplyDiscountDto } from '../dtos/apply-discount.dto';
import { CreateBillDto } from '../dtos/create-bill.dto';
import { BillEntity, BillStatus, PaymentMethod } from '../entities/bill.entity';
import { OrderEntity, OrderStatus } from '../entities/order.entity';

@Injectable()
export class BillService {
  constructor(
    @InjectRepository(BillEntity)
    private readonly billRepository: Repository<BillEntity>,
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    private readonly tableService: TableService,
    @Inject(forwardRef(() => PaymentService))
    private readonly paymentService: PaymentService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async createBill(createBillDto: CreateBillDto): Promise<BillEntity> {
    // Verify order exists and is served
    const order = await this.orderRepository.findOne({
      where: { id: createBillDto.orderId },
      relations: ['items', 'items.menuItem'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }



    // Check if bill already exists for this order
    const existingBill = await this.billRepository.findOne({
      where: { orderId: createBillDto.orderId },
    });

    if (existingBill) {
      throw new BadRequestException('Bill already exists for this order');
    }

    // Calculate totals
    const subtotal = Number(createBillDto.subtotal);
    const tax = createBillDto.tax !== undefined ? Number(createBillDto.tax) : subtotal * 0.1; // 10% tax
    const discount = createBillDto.discount || 0;
    const discountPercentage = createBillDto.discountPercentage || 0;

    let finalDiscount = discount;
    if (discountPercentage > 0) {
      finalDiscount = subtotal * (discountPercentage / 100);
    }

    const total = subtotal + tax - finalDiscount;

    const bill = this.billRepository.create({
      orderId: createBillDto.orderId,
      tableId: createBillDto.tableId || order.tableId,
      subtotal,
      tax,
      discount: finalDiscount,
      discountPercentage,
      total,
      notes: createBillDto.notes,
      status: BillStatus.PENDING,
    });

    return this.billRepository.save(bill);
  }

  async getBillById(id: string): Promise<BillEntity> {
    const bill = await this.billRepository.findOne({
      where: { id },
      relations: ['order', 'order.items', 'order.items.menuItem', 'order.table'],
    });

    if (!bill) {
      throw new NotFoundException('Bill not found');
    }

    return bill;
  }

  async getBillByOrderId(orderId: string): Promise<BillEntity> {
    const bill = await this.billRepository.findOne({
      where: { orderId },
      relations: ['order', 'order.items', 'order.items.menuItem', 'order.table'],
    });

    if (!bill) {
      throw new NotFoundException('Bill not found for this order');
    }

    return bill;
  }

  async getBillsByTable(tableId: string): Promise<BillEntity[]> {
    return this.billRepository.find({
      where: { tableId },
      relations: ['order', 'order.items', 'order.items.menuItem', 'order.table'],
      order: { createdAt: 'DESC' },
    });
  }

  async applyDiscount(id: string, applyDiscountDto: ApplyDiscountDto): Promise<BillEntity> {
    const bill = await this.getBillById(id);

    if (bill.status !== BillStatus.PENDING) {
      throw new BadRequestException('Can only apply discount to pending bills');
    }

    let discount = 0;
    let discountPercentage = 0;

    if (applyDiscountDto.discountAmount) {
      discount = Number(applyDiscountDto.discountAmount);
    } else if (applyDiscountDto.discountPercentage) {
      discountPercentage = Number(applyDiscountDto.discountPercentage);
      discount = bill.subtotal * (discountPercentage / 100);
    }

    const total = bill.subtotal + bill.tax - discount;

    bill.discount = discount;
    bill.discountPercentage = discountPercentage;
    bill.total = total;

    if (applyDiscountDto.reason) {
      bill.notes = bill.notes
        ? `${bill.notes}\nDiscount: ${applyDiscountDto.reason}`
        : `Discount: ${applyDiscountDto.reason}`;
    }

    return this.billRepository.save(bill);
  }

  async processPayment(id: string, paymentMethod: PaymentMethod): Promise<BillEntity> {
    const bill = await this.getBillById(id);

    if (bill.status === BillStatus.PAID) {
      throw new BadRequestException('Bill has already been paid');
    }

    if (bill.status === BillStatus.CANCELLED) {
      throw new BadRequestException('Cannot process payment for cancelled bill');
    }

    // Update payment method
    bill.paymentMethod = paymentMethod;

    // For CASH payment, we just update the method and wait for waiter confirmation
    if (paymentMethod === PaymentMethod.CASH) {
      return this.billRepository.save(bill);
    }

    // For other methods (Transfer, Card, etc.), we assume auto-confirmation/mock success
    return this.confirmPayment(id);
  }

  // Confirm payment (used by Waiter for Cash, or automatically for Transfer)
  async confirmPayment(id: string): Promise<BillEntity> {
    const bill = await this.getBillById(id);

    if (bill.status === BillStatus.PAID) {
      throw new BadRequestException('Bill has already been paid');
    }

    bill.status = BillStatus.PAID;
    bill.paidAt = new Date();

    // Update pending payment transactions to SUCCESS
    if (this.paymentService) {
      try {
        await this.paymentService.confirmTransactionsByOrder(bill.orderId);
      } catch (error) {
        console.error(`Failed to confirm payment transactions for order ${bill.orderId}:`, error);
      }
    }

    // Update order status to completed
    await this.orderRepository.update(bill.orderId, { status: OrderStatus.COMPLETED });

    // Emit event to update waiter UI
    try {
      this.eventsGateway.server.emit('order:update');
    } catch (error) {
      console.error('Failed to emit order:update event:', error);
    }

    // Release table - set status back to AVAILABLE
    if (bill.order?.tableId) {
      try {
        await this.tableService.releaseTable(bill.order.tableId);
        console.log(`✅ Released table ${bill.order.tableId} after payment`);
      } catch (error) {
        console.error(`Failed to release table ${bill.order.tableId}:`, error.message);
        // Don't fail the payment if table release fails
      }
    }

    return this.billRepository.save(bill);
  }

  async getAllBills(): Promise<BillEntity[]> {
    return this.billRepository.find({
      relations: ['order', 'order.items', 'order.items.menuItem', 'order.table'],
      order: { createdAt: 'DESC' },
    });
  }

  async getPendingBills(): Promise<BillEntity[]> {
    return this.billRepository.find({
      where: { status: BillStatus.PENDING },
      relations: ['order', 'order.items', 'order.items.menuItem', 'order.table'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get all paid bills within a date range
   */
  async getPaidBillsInDateRange(startDate: Date, endDate: Date): Promise<BillEntity[]> {
    return this.billRepository.find({
      where: {
        status: BillStatus.PAID,
        createdAt: Between(startDate, endDate),
      },
      relations: ['order'],
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Get all paid bills within a date range (without relations)
   */
  async getPaidBillsInDateRangeSimple(startDate: Date, endDate: Date): Promise<BillEntity[]> {
    return this.billRepository.find({
      where: {
        status: BillStatus.PAID,
        createdAt: Between(startDate, endDate),
      },
    });
  }

  /**
   * Get total revenue from paid bills in date range
   */
  async getTotalRevenueInDateRange(startDate: Date, endDate: Date): Promise<number> {
    const bills = await this.getPaidBillsInDateRangeSimple(startDate, endDate);
    return bills.reduce((sum, bill) => sum + Number(bill.total), 0);
  }

  /**
   * Get bills count in date range
   */
  async getBillsCountInDateRange(startDate: Date, endDate: Date): Promise<number> {
    return this.billRepository.count({
      where: {
        status: BillStatus.PAID,
        createdAt: Between(startDate, endDate),
      },
    });
  }
}
