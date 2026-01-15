import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserSettingsModule } from '../../../user-settings/user-settings.module';
import { UserModule } from '../../../user/user.module';
import { NotiEmailModule } from '../noti-email/noti-email.module';
import { NotiFcmModule } from '../noti-fcm/noti-fcm.module';
import { NotiMessageModule } from '../noti-message/noti-message.module';
import { NotiSseModule } from '../noti-sse/noti-sse.module';
import { NotificationController } from './controllers';
import { NotificationEntity } from './entities';
import { NotificationToEmailMapper, NotificationToMessageMapper } from './mappers';
import { NotificationQueryService, NotificationSenderService } from './services';

@Module({
  imports: [
    TypeOrmModule.forFeature([NotificationEntity]),
    NotiMessageModule.forRoot(),
    UserSettingsModule,
    NotiSseModule,
    NotiFcmModule,
    NotiEmailModule.forRoot(),
    UserModule,
  ],
  controllers: [NotificationController],
  providers: [
    NotificationSenderService,
    NotificationQueryService,
    NotificationToEmailMapper,
    NotificationToMessageMapper,
  ],
  exports: [NotificationSenderService, NotificationQueryService],
})
export class NotiCoreModule {}
