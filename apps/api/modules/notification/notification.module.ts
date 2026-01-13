import { Module } from '@nestjs/common';

import { NotiEmailModule } from './packages/noti-email/noti-email.module';
import { NotiSseModule } from './packages/noti-sse/noti-sse.module';

@Module({
  imports: [NotiSseModule, NotiEmailModule],
  exports: [NotiSseModule, NotiEmailModule],
})
export class NotificationModule {}
