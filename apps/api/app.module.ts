import { getConfig } from '@app/common';
import { Module } from '@nestjs/common';

import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { MenuModule } from './modules/menu/menu.module';
import { OrderModule } from './modules/order/order.module';
import { PaymentModule } from './modules/payment';
import { ReviewModule } from './modules/review/review.module';
import { TableModule } from './modules/table/table.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule.forRoot({
      jwtSecret: getConfig('token.secret'),
      jwtExpiresIn: getConfig('token.expiresIn'),
    }),
    UserModule,
    TableModule,
    MenuModule,
    OrderModule,
    ReviewModule,
    PaymentModule.forRoot(),
  ],
})
export class AppModule {}
