import { ApiResponseDto } from '@app/common';
import { Public, UserSession } from '@app/common/decorators';
import type { TokenPayload } from '@app/common/interfaces';
import { JwtAuthGuard } from '@app/module/auth/guards';
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import {
  EmailVerificationDto,
  OrderConfirmationEmailDto,
  PasswordResetEmailDto,
  SendEmailDto,
  SendEmailResponseDto,
  TestEmailDto,
  WelcomeEmailDto,
} from '../dtos';
import { NotiEmailService } from '../services/noti-email.service';

@ApiTags('Notification / Email')
@Controller({ path: '/api/notification/email', version: '1' })
export class NotiEmailController {
  constructor(private readonly notiEmailService: NotiEmailService) {}

  @Post('send')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Send Email',
    description:
      'Send an email with optional template rendering. Can use pre-defined templates or send custom HTML/text content.',
  })
  @ApiBody({ type: SendEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Email sent successfully',
    type: ApiResponseDto(SendEmailResponseDto),
  })
  async sendEmail(
    @Body() sendEmailDto: SendEmailDto,
    @UserSession() _userSession: TokenPayload,
  ): Promise<SendEmailResponseDto> {
    const result = await this.notiEmailService.sendEmail({
      to: sendEmailDto.to,
      subject: sendEmailDto.subject,
      template: sendEmailDto.template,
      context: sendEmailDto.context,
      html: sendEmailDto.html,
      text: sendEmailDto.text,
      cc: sendEmailDto.cc,
      bcc: sendEmailDto.bcc,
    });

    return result;
  }

  @Post('send/welcome')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Send Welcome Email',
    description: 'Send a welcome email to a new user using the welcome template.',
  })
  @ApiBody({ type: WelcomeEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Welcome email sent successfully',
    type: ApiResponseDto(SendEmailResponseDto),
  })
  async sendWelcomeEmail(@Body() body: WelcomeEmailDto): Promise<SendEmailResponseDto> {
    return this.notiEmailService.sendWelcomeEmail(body.to, body.userName, body.activationLink);
  }

  @Post('send/order-confirmation')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Send Order Confirmation Email',
    description: 'Send an order confirmation email to customer.',
  })
  @ApiBody({ type: OrderConfirmationEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Order confirmation email sent successfully',
    type: ApiResponseDto(SendEmailResponseDto),
  })
  async sendOrderConfirmationEmail(
    @Body() body: OrderConfirmationEmailDto,
  ): Promise<SendEmailResponseDto> {
    return this.notiEmailService.sendOrderConfirmationEmail(body.to, {
      orderNumber: body.orderNumber,
      customerName: body.customerName,
      items: body.items,
      totalAmount: body.totalAmount,
      orderDate: body.orderDate,
    });
  }

  @Post('send/password-reset')
  @Public()
  @ApiOperation({
    summary: 'Send Password Reset Email',
    description: 'Send a password reset email with reset link.',
  })
  @ApiBody({ type: PasswordResetEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Password reset email sent successfully',
    type: ApiResponseDto(SendEmailResponseDto),
  })
  async sendPasswordResetEmail(@Body() body: PasswordResetEmailDto): Promise<SendEmailResponseDto> {
    return this.notiEmailService.sendPasswordResetEmail(body.to, body.userName, body.resetLink);
  }

  @Post('send/email-verification')
  @Public()
  @ApiOperation({
    summary: 'Send Email Verification',
    description: 'Send an email verification link to user.',
  })
  @ApiBody({ type: EmailVerificationDto })
  @ApiResponse({
    status: 200,
    description: 'Email verification sent successfully',
    type: ApiResponseDto(SendEmailResponseDto),
  })
  async sendEmailVerification(@Body() body: EmailVerificationDto): Promise<SendEmailResponseDto> {
    return this.notiEmailService.sendEmailVerification(
      body.to,
      body.userName,
      body.verificationLink,
    );
  }

  @Post('test')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Test Email Template',
    description: 'Send a test email with specified template and sample data.',
  })
  @ApiBody({ type: TestEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Test email sent successfully',
    type: ApiResponseDto(SendEmailResponseDto),
  })
  async testEmail(@Body() testEmailDto: TestEmailDto): Promise<SendEmailResponseDto> {
    return this.notiEmailService.sendTemplateEmail(
      testEmailDto.to,
      testEmailDto.template,
      testEmailDto.context || {},
    );
  }

  @Get('templates')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List Available Email Templates',
    description: 'Get a list of all available email templates.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of available email templates',
    schema: {
      type: 'object',
      properties: {
        templates: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              subject: { type: 'string' },
              htmlPath: { type: 'string' },
              textPath: { type: 'string' },
            },
          },
        },
      },
    },
  })
  async listTemplates() {
    // We need to get the EmailTemplateService
    const { EmailTemplateService: TemplateService } =
      await import('../services/email-template.service');
    const emailTemplateService = new TemplateService();
    return {
      templates: emailTemplateService.getAvailableTemplates(),
    };
  }
}
