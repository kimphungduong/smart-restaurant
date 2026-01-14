import { Module } from '@nestjs/common';

import { NotiEmailController } from './controllers/noti-email.controller';
import { EmailTemplateService } from './services/email-template.service';
import { NotiEmailService } from './services/noti-email.service';

@Module({
  imports: [],
  controllers: [NotiEmailController],
  providers: [NotiEmailService, EmailTemplateService],
  exports: [NotiEmailService, EmailTemplateService],
})
export class NotiEmailModule {}
