import { ResponseBuilder, type TokenPayload, UserSession } from '@app/common';
import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../../auth/guards';
import { GetTransactionsDto, InitiatePaymentDto } from '../dtos';
import { PaymentMethod } from '../interfaces';
import { PaymentService } from '../services';

@ApiTags('Payment')
@Controller('/api/payments')
@UseGuards(JwtAuthGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  /**
   * Get current user's transaction history
   */
  @ApiOperation({ summary: 'Get my transaction history' })
  @ApiOkResponse({ description: 'List of user transactions' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('my-transactions')
  async getMyTransactions(@UserSession() user: { id: string }, @Query() query: GetTransactionsDto) {
    const result = await this.paymentService.getUserTransactions(user.id, {
      status: query.status,
      page: query.page,
      limit: query.limit,
    });
    return ResponseBuilder.createResponse({ data: result });
  }

  /**
   * Get available payment methods
   */
  @ApiOperation({ summary: 'Get available payment methods' })
  @ApiOkResponse({ description: 'List of available payment methods' })
  @Get('methods')
  getAvailableMethods() {
    const methods = this.paymentService.getAvailableMethods();
    return ResponseBuilder.createResponse({ data: { methods } });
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
  async initiatePayment(@Body() dto: InitiatePaymentDto, @UserSession() user: TokenPayload) {
    const result = await this.paymentService.initiatePayment({
      orderId: dto.orderId,
      amount: dto.amount,
      currency: dto.currency,
      description: dto.description,
      redirectUrl: dto.redirectUrl,
      customerInfo: dto.customerInfo,
      metadata: { ...dto.metadata, method: dto.method, userId: user.sub },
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
  async verifyPayment(@Param('transactionId') transactionId: string) {
    const verification = await this.paymentService.verifyPayment(transactionId);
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
  ) {
    const result = await this.paymentService.confirmCashPayment(transactionId, staffId);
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
  async cancelPayment(@Param('transactionId') transactionId: string) {
    const result = await this.paymentService.cancelPayment(transactionId);
    return ResponseBuilder.createResponse({ data: result });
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
  async handleCallback(@Param('method') method: PaymentMethod, @Body() data: any) {
    const verification = await this.paymentService.handleCallback(method, data);
    return ResponseBuilder.createResponse({ data: verification });
  }
}
