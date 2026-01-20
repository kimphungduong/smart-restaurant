import { getConfig } from '@app/common';
import { Module } from '@nestjs/common';

import { AxiosModule } from './axios/axios.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { MenuModule } from './modules/menu/menu.module';
import { NotificationModule } from './modules/notification/notification.module';
import { OrderModule } from './modules/order/order.module';
import { PaymentModule } from './modules/payment';
import { ReportModule } from './modules/report/report.module';
import { ReviewModule } from './modules/review/review.module';
import { TableModule } from './modules/table/table.module';
import { UserSettingsModule } from './modules/user-settings/user-settings.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    DatabaseModule,
    AxiosModule.forRoot(),
    AuthModule.forRoot({
      jwtSecret: getConfig('token.secret'),
      jwtExpiresIn: getConfig('token.expiresIn'),
    }),
    UserModule,
    UserSettingsModule,
    TableModule,
    MenuModule,
    OrderModule,
    ReviewModule,
    PaymentModule.forRoot(),
    NotificationModule,
    ReportModule,
  ],
})
export class AppModule {}
