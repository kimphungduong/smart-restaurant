import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import { TableService } from '../services/table.service';

@ApiTags('Public / Menu')
@Controller('api/menu/qr-verify')
export class MenuController {
  constructor(private readonly tableService: TableService) {}

  @Get()
  @ApiOperation({ summary: 'Verify QR token and load menu' })
  @ApiQuery({ name: 'token', required: true, description: 'Signed QR token from scanned code' })
  async verifyTokenAndLoadMenu(@Query('token') token: string) {
    const { tableId, table } = await this.tableService.verifyQrToken(token);

    // Return with data wrapper to work with HttpResponseInterceptor
    return {
      data: {
        tableId,
        tableNumber: table.tableNumber,
        tableCapacity: table.capacity,
        tableLocation: table.location,
      },
      message: 'QR code verified successfully',
    };
  }
}
