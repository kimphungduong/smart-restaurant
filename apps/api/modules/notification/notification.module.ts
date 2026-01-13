import { Module } from '@nestjs/common';

import { NotiCoreModule } from './packages/noti-core/noti-core.module';
import { NotiEmailModule } from './packages/noti-email/noti-email.module';
import { NotiFcmModule } from './packages/noti-fcm/noti-fcm.module';
import { NotiMessageModule } from './packages/noti-message/noti-message.module';
import { NotiSseModule } from './packages/noti-sse/noti-sse.module';

@Module({
  imports: [
    NotiMessageModule.forRoot(),
    NotiCoreModule,
    NotiSseModule,
    NotiEmailModule,
    NotiFcmModule,
  ],
  exports: [NotiCoreModule, NotiMessageModule, NotiSseModule, NotiEmailModule, NotiFcmModule],
})
export class NotificationModule {}
