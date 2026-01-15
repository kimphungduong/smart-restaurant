import { plainToInstance } from 'class-transformer';

import { ApiResponseDto, ResponseBuilder } from '@app/common';
import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import type { EmailTemplateName } from '../constants';
import { SendEmailResponseDto, TestEmailDto } from '../dtos';
import { NotiEmailService } from '../services/noti-email.service';

@ApiTags('Notification / Email')
@Controller({ path: '/api/notification/email', version: '1' })
export class NotiEmailController {
  constructor(private readonly notiEmailService: NotiEmailService) {}

  @Post('test')
  @ApiOperation({
    summary: 'Test Email Template',
    description: 'Send a test email with specified template and sample data.',
  })
  @ApiBody({ type: TestEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Test email sent successfully.',
    type: ApiResponseDto(SendEmailResponseDto),
  })
  async testEmail(@Body() testEmailDto: TestEmailDto) {
    const data = await this.notiEmailService.sendTemplateEmail(
      testEmailDto.to,
      testEmailDto.template as EmailTemplateName,
      testEmailDto.context || {},
    );

    return ResponseBuilder.createResponse({ data: plainToInstance(SendEmailResponseDto, data) });
  }
}
