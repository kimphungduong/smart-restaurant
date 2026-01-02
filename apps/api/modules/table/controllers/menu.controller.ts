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

    return {
      success: true,
      message: 'QR code verified successfully',
      tableId,
      tableNumber: table.tableNumber,
      tableCapacity: table.capacity,
      tableLocation: table.location,
      // TODO: Load actual menu items here
      menu: [],
    };
  }
}
