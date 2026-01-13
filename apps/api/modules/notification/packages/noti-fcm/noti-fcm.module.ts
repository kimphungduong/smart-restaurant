import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { NotiFcmController } from './controllers/noti-fcm.controller';
import { FcmTokenEntity } from './entities';
import { NotiFcmService } from './services/noti-fcm.service';

@Module({
  imports: [TypeOrmModule.forFeature([FcmTokenEntity])],
  controllers: [NotiFcmController],
  providers: [NotiFcmService],
  exports: [NotiFcmService, TypeOrmModule],
})
export class NotiFcmModule {}
