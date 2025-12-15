import { getConfig } from '@app/common';
import { CoreModule } from '@app/core';
import { Module } from '@nestjs/common';

import { AccountAuthenticateModule } from './modules/auth/auth.module';
import { PasswordAuthStrategy } from './modules/auth/strategies/password.strategy';
import { TableModule } from './modules/table/table.module';

@Module({
  imports: [
    CoreModule.forRoot(),
    AccountAuthenticateModule.forRoot({
      jwtSecret: getConfig('token.secret'),
      jwtExpiresIn: getConfig('token.expiresIn'),
      strategies: [PasswordAuthStrategy],
    }),
    TableModule,
  ],
})
export class AppModule {}
