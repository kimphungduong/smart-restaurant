import { Response } from 'express';

import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import { CreateTableDto } from '../dtos/create-table.dto';
import { TableFiltersDto } from '../dtos/table-filters.dto';
import { UpdateTableStatusDto } from '../dtos/update-table-status.dto';
import { UpdateTableDto } from '../dtos/update-table.dto';
import { DownloadService } from '../services/download.service';
import { TableService } from '../services/table.service';

@ApiTags('Admin / Tables')
@Controller('api/admin/tables')
// @UseGuards(JwtAuthGuard, AdminGuard) // TODO: Add auth guards
export class TableController {
  constructor(
    private readonly tableService: TableService,
    private readonly downloadService: DownloadService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all tables with filters' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive'] })
  @ApiQuery({ name: 'location', required: false })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['tableNumber', 'capacity', 'createdAt'] })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  async findAll(@Query() filters: TableFiltersDto) {
    return this.tableService.findAll(filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single table details' })
  async findOne(@Param('id') id: string) {
    return this.tableService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new table' })
  @ApiBody({ type: CreateTableDto })
  async create(@Body() createTableDto: CreateTableDto) {
    return this.tableService.create(createTableDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update table details' })
  @ApiBody({ type: UpdateTableDto })
  async update(@Param('id') id: string, @Body() updateTableDto: UpdateTableDto) {
    return this.tableService.update(id, updateTableDto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update table status (activate/deactivate)' })
  @ApiBody({ type: UpdateTableStatusDto })
  async updateStatus(@Param('id') id: string, @Body() updateStatusDto: UpdateTableStatusDto) {
    return this.tableService.updateStatus(id, updateStatusDto);
  }

  @Post(':id/qr/generate')
  @ApiOperation({ summary: 'Generate or regenerate QR code for table' })
  async generateQrCode(@Param('id') id: string) {
    return this.tableService.generateQrCode(id);
  }

  @Get(':id/qr/download')
  @ApiOperation({ summary: 'Download QR code as PNG or PDF' })
  @ApiQuery({
    name: 'format',
    required: false,
    enum: ['png', 'pdf'],
    description: 'Download format',
  })
  async downloadQrCode(
    @Param('id') id: string,
    @Query('format') format: string = 'png',
    @Res() res: Response,
  ) {
    const table = await this.tableService.findOne(id);

    if (format === 'pdf') {
      return this.downloadService.downloadQrCodePdf(table, res);
    }

    return this.downloadService.downloadQrCodePng(table, res);
  }

  @Get('qr/download-all')
  @ApiOperation({ summary: 'Download all QR codes as ZIP or PDF' })
  @ApiQuery({
    name: 'format',
    required: false,
    enum: ['zip', 'pdf'],
    description: 'Download format',
  })
  async downloadAllQrCodes(@Query('format') format: string = 'zip', @Res() res: Response) {
    const tables = await this.tableService.findAll({});

    if (format === 'pdf') {
      return this.downloadService.downloadAllQrCodesPdf(tables, res);
    }

    return this.downloadService.downloadAllQrCodesZip(tables, res);
  }

  @Post('qr/regenerate-all')
  @ApiOperation({ summary: 'Regenerate all QR codes (bulk operation)' })
  async regenerateAllQrCodes() {
    return this.tableService.regenerateAllQrCodes();
  }
}
