import { ResponseBuilder } from '@app/common';
import { BadRequestException, Body, Controller, Get, Inject, Param, Post } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { PAYMENT_STRATEGIES } from '../constants';
import { InitiatePaymentDto } from '../dtos';
import { PaymentMethod, PaymentResult } from '../interfaces';
import type { BasePaymentStrategy } from '../strategies';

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
    // TODO: Implement verification logic
    // Need to know which payment method was used for this transaction
    // Should query from database to get payment method, then use appropriate strategy
    return { message: 'TODO: Implement verification' };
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
