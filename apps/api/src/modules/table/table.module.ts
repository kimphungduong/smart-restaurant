import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';

import { getConfig } from '@app/common';

import { MenuController } from './controllers/menu.controller';
import { TableController } from './controllers/table.controller';
import { TableEntity } from './entities/table.entity';
import { DownloadService } from './services/download.service';
import { QrService } from './services/qr.service';
import { TableService } from './services/table.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TableEntity]),
    JwtModule.register({
      secret: getConfig('token.secret'),
      signOptions: { expiresIn: '365d' }, // QR codes valid for 1 year (or remove expiration)
    }),
  ],
  controllers: [TableController, MenuController],
  providers: [TableService, QrService, DownloadService],
  exports: [TableService, QrService],
})
export class TableModule {}
