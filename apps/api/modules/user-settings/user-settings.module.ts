import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserSettingsController } from './controllers';
import { UserSettingsEntity } from './entities';
import { NotificationSettingsService, UserSettingsService } from './services';

@Module({
  imports: [TypeOrmModule.forFeature([UserSettingsEntity])],
  controllers: [UserSettingsController],
  providers: [NotificationSettingsService, UserSettingsService],
  exports: [NotificationSettingsService, UserSettingsService, TypeOrmModule],
})
export class UserSettingsModule {}
