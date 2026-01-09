import { ResponseBuilder } from '@app/common';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import { PAYMENT_STRATEGIES } from '../constants';
import { InitiatePaymentDto } from '../dtos';
import { PaymentMethod } from '../interfaces';
import { type BasePaymentStrategy, CashPaymentStrategy } from '../strategies';

@ApiTags('Payment')
@Controller('/api/payments')
export class PaymentController {
  constructor(
    @Inject(PAYMENT_STRATEGIES)
    private readonly strategies: BasePaymentStrategy[],
  ) {}

  /**
   * Get available payment methods
   */
  @ApiOperation({ summary: 'Get available payment methods' })
  @ApiOkResponse({ description: 'List of available payment methods' })
  @Get('methods')
  getAvailableMethods(): { methods: PaymentMethod[] } {
    const methods = this.strategies.map(s => s.method);
    return { methods };
  }

  /**
   * Initiate payment
   */
  @ApiOperation({
    summary: 'Initiate a new payment',
    description: 'Create a payment transaction with selected method',
  })
  @ApiBody({ type: InitiatePaymentDto })
  @ApiOkResponse({ description: 'Payment initiated successfully' })
  @Post('initiate')
  async initiatePayment(@Body() dto: InitiatePaymentDto) {
    const strategy = this.strategies.find(s => s.method === dto.method);
    if (!strategy) {
      throw new BadRequestException(`Unsupported payment method: ${dto.method}`);
    }

    const result = await strategy.initiatePayment({
      orderId: dto.orderId,
      amount: dto.amount,
      currency: dto.currency,
      description: dto.description,
      redirectUrl: dto.redirectUrl,
      customerInfo: dto.customerInfo,
      metadata: dto.metadata,
    });

    return ResponseBuilder.createResponse({ data: result });
  }

  /**
   * Verify payment status
   */
  @ApiOperation({
    summary: 'Verify payment status',
    description: 'Check the current status of a payment transaction',
  })
  @ApiOkResponse({ description: 'Payment verification result' })
  @Get(':transactionId/verify')
  async verifyPayment(@Param('transactionId') transactionId: string): Promise<any> {
    // Find transaction in database to get payment method
    // For now, we'll try to extract method from transactionId prefix
    const method = this.getMethodFromTransactionId(transactionId);
    const strategy = this.strategies.find(s => s.method === method);

    if (!strategy) {
      throw new BadRequestException(
        `Cannot determine payment method for transaction ${transactionId}`,
      );
    }

    const verification = await strategy.verifyPayment(transactionId);
    return ResponseBuilder.createResponse({ data: verification });
  }

  /**
   * Confirm cash payment (staff only)
   */
  @ApiOperation({
    summary: 'Confirm cash payment',
    description: 'Staff confirms that cash payment has been received',
  })
  @ApiQuery({ name: 'staffId', required: false, description: 'Staff ID who confirms the payment' })
  @ApiOkResponse({ description: 'Cash payment confirmed' })
  @Post(':transactionId/confirm')
  async confirmCashPayment(
    @Param('transactionId') transactionId: string,
    @Query('staffId') staffId?: string,
  ): Promise<any> {
    // Only cash payments can be confirmed
    if (!transactionId.startsWith('CASH_')) {
      throw new BadRequestException('Only cash payments can be confirmed via this endpoint');
    }

    const strategy = this.strategies.find(
      s => s.method === PaymentMethod.CASH,
    ) as CashPaymentStrategy;
    if (!strategy) {
      throw new BadRequestException('Cash payment strategy not found');
    }

    const result = await strategy.confirmPayment(transactionId, staffId);
    return ResponseBuilder.createResponse({ data: result });
  }

  /**
   * Cancel payment
   */
  @ApiOperation({
    summary: 'Cancel payment',
    description: 'Cancel a pending payment transaction',
  })
  @ApiOkResponse({ description: 'Payment cancelled successfully' })
  @Post(':transactionId/cancel')
  async cancelPayment(@Param('transactionId') transactionId: string): Promise<any> {
    const method = this.getMethodFromTransactionId(transactionId);
    const strategy = this.strategies.find(s => s.method === method);

    if (!strategy) {
      throw new BadRequestException(
        `Cannot determine payment method for transaction ${transactionId}`,
      );
    }

    const result = await strategy.cancelPayment(transactionId);
    return ResponseBuilder.createResponse({ data: result });
  }

  /**
   * Helper to extract payment method from transaction ID
   */
  private getMethodFromTransactionId(transactionId: string): PaymentMethod {
    if (transactionId.startsWith('CASH_')) return PaymentMethod.CASH;
    if (transactionId.startsWith('MOMO_')) return PaymentMethod.MOMO;
    if (transactionId.startsWith('BANK_')) return PaymentMethod.BANK_TRANSFER;
    throw new BadRequestException(`Invalid transaction ID format: ${transactionId}`);
  }

  /**
   * Handle payment callback/webhook
   */
  @ApiOperation({
    summary: 'Handle payment callback',
    description: 'Webhook endpoint for payment gateway callbacks',
  })
  @ApiOkResponse({ description: 'Callback processed successfully' })
  @Post('callback/:method')
  async handleCallback(@Param('method') method: PaymentMethod, @Body() data: any): Promise<any> {
    const strategy = this.strategies.find(s => s.method === method);
    if (!strategy) {
      throw new BadRequestException(`Unsupported payment method: ${method}`);
    }

    const verification = await strategy.handleCallback(data);
    return verification;
  }
}
