import { Module } from '@nestjs/common';

import { NotiEmailModule } from './packages/noti-email/noti-email.module';
import { NotiFcmModule } from './packages/noti-fcm/noti-fcm.module';
import { NotiMessageModule } from './packages/noti-message/noti-message.module';
import { NotiSseModule } from './packages/noti-sse/noti-sse.module';

@Module({
  imports: [NotiSseModule, NotiEmailModule, NotiFcmModule, NotiMessageModule.forRoot()],
  exports: [NotiSseModule, NotiEmailModule, NotiFcmModule, NotiMessageModule],
})
export class NotificationModule {}
