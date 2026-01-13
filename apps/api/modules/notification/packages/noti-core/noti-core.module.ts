import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserSettingsModule } from '../../../user-settings/user-settings.module';
import { NotiMessageModule } from '../noti-message/noti-message.module';
import { NotificationController } from './controllers';
import { NotificationEntity } from './entities';
import { NotificationService } from './services';

@Module({
  imports: [
    TypeOrmModule.forFeature([NotificationEntity]),
    NotiMessageModule.forRoot(),
    UserSettingsModule,
  ],
  controllers: [NotificationController],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotiCoreModule {}
