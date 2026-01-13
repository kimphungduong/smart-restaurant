import { Module } from '@nestjs/common';

import { NotiFcmController } from './controllers/noti-fcm.controller';
import { NotiFcmService } from './services/noti-fcm.service';

@Module({
  imports: [],
  controllers: [NotiFcmController],
  providers: [NotiFcmService],
  exports: [NotiFcmService],
})
export class NotiFcmModule {}
