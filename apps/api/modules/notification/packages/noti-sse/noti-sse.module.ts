import { getConfig } from '@app/common';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { NotiSseController } from './controller/noti-sse.controller';
import { NotiSseService } from './services/noti-sse.service';
import { SseTokenService } from './services/sse-token.service';

@Module({
  imports: [
    JwtModule.register({
      secret: getConfig('notification.sse.tokenSecret'),
      signOptions: { expiresIn: '5m' },
    }),
  ],
  controllers: [NotiSseController],
  providers: [NotiSseService, SseTokenService],
  exports: [NotiSseService, SseTokenService],
})
export class NotiSseModule {}
