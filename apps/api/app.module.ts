import { getConfig } from '@app/common';
import { Module } from '@nestjs/common';

import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { MenuModule } from './modules/menu/menu.module';
import { TableModule } from './modules/table/table.module';
import { UserModule } from './modules/user/user.module';
import { OrderModule } from './modules/order/order.module';
import { ReviewModule } from './modules/review/review.module';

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
  ],
})
export class AppModule {}
