import { Module } from '@nestjs/common';

import { NotiSseModule } from './packages/noti-sse/noti-sse.module';

@Module({
  imports: [NotiSseModule],
  exports: [NotiSseModule],
})
export class NotificationModule {}
