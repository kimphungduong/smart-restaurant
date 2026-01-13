import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserSettingsController } from './controllers';
import { UserSettingsEntity } from './entities';
import { UserSettingsService } from './services';

@Module({
  imports: [TypeOrmModule.forFeature([UserSettingsEntity])],
  controllers: [UserSettingsController],
  providers: [UserSettingsService],
  exports: [UserSettingsService, TypeOrmModule],
})
export class UserSettingsModule {}
