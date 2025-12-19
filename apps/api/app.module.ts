import { getConfig } from '@app/common';
import { Module } from '@nestjs/common';

import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { TableModule } from './modules/table/table.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule.forRoot({
      jwtSecret: getConfig('token.secret'),
      jwtExpiresIn: getConfig('token.expiresIn'),
    }),
    TableModule,
  ],
})
export class AppModule {}
