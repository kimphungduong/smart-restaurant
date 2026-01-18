import { Repository } from 'typeorm';

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { CreateTableDto } from '../dtos/create-table.dto';
import { TableFiltersDto } from '../dtos/table-filters.dto';
import { UpdateTableStatusDto } from '../dtos/update-table-status.dto';
import { UpdateTableDto } from '../dtos/update-table.dto';
import { TableEntity, TableStatus } from '../entities/table.entity';
import { QrService } from './qr.service';

@Injectable()
export class TableService {
  constructor(
    @InjectRepository(TableEntity)
    private readonly tableRepository: Repository<TableEntity>,
    private readonly qrService: QrService,
  ) {}

  /**
   * Create new table
   */
  async create(createTableDto: CreateTableDto): Promise<TableEntity> {
    // Check if table number already exists
    const existing = await this.tableRepository.findOne({
      where: { tableNumber: createTableDto.tableNumber },
    });

    if (existing) {
      throw new BadRequestException(`Table number '${createTableDto.tableNumber}' already exists`);
    }

    const table = this.tableRepository.create(createTableDto);
    return this.tableRepository.save(table);
  }

  /**
   * Get all tables with filters and sorting
   */
  async findAll(filters: TableFiltersDto): Promise<TableEntity[]> {
    const query = this.tableRepository.createQueryBuilder('table');

    // Apply filters
    if (filters.status) {
      query.andWhere('table.status = :status', { status: filters.status });
    }

    if (filters.location) {
      query.andWhere('table.location = :location', { location: filters.location });
    }

    // Apply sorting
    const sortBy = filters.sortBy || 'tableNumber';
    const sortOrder = filters.sortOrder || 'ASC';
    query.orderBy(`table.${sortBy}`, sortOrder);

    return query.getMany();
  }

  /**
   * Get single table by ID
   */
  async findOne(id: string): Promise<TableEntity> {
    const table = await this.tableRepository.findOne({ where: { id } });

    if (!table) {
      throw new NotFoundException(`Table with ID '${id}' not found`);
    }

    return table;
  }

  /**
   * Update table details
   */
  async update(id: string, updateTableDto: UpdateTableDto): Promise<TableEntity> {
    const table = await this.findOne(id);

    // Check if new table number conflicts with existing
    if (updateTableDto.tableNumber && updateTableDto.tableNumber !== table.tableNumber) {
      const existing = await this.tableRepository.findOne({
        where: { tableNumber: updateTableDto.tableNumber },
      });

      if (existing) {
        throw new BadRequestException(
          `Table number '${updateTableDto.tableNumber}' already exists`,
        );
      }
    }

    Object.assign(table, updateTableDto);
    return this.tableRepository.save(table);
  }

  /**
   * Update table status (activate/deactivate)
   */
  async updateStatus(id: string, updateStatusDto: UpdateTableStatusDto): Promise<TableEntity> {
    const table = await this.findOne(id);

    // TODO: Check if table has active orders before deactivation
    // For now, just update status

    table.status = updateStatusDto.status;
    return this.tableRepository.save(table);
  }

  /**
   * Generate QR code for table
   */
  async generateQrCode(id: string): Promise<TableEntity> {
    const table = await this.findOne(id);

    // Generate new signed token
    const token = await this.qrService.generateQrToken(table.id);

    // Update table with new token
    table.qrToken = token;
    table.qrTokenCreatedAt = new Date();

    return this.tableRepository.save(table);
  }

  /**
   * Regenerate QR code (invalidate old one)
   */
  async regenerateQrCode(id: string): Promise<TableEntity> {
    // Same as generate, which automatically invalidates old token
    return this.generateQrCode(id);
  }

  /**
   * Regenerate all QR codes
   */
  async regenerateAllQrCodes(): Promise<{ updated: number }> {
    const tables = await this.tableRepository.find();
    let updated = 0;

    for (const table of tables) {
      try {
        await this.generateQrCode(table.id);
        updated++;
      } catch (error) {
        console.error(`Failed to regenerate QR for table ${table.id}:`, error);
      }
    }

    return { updated };
  }

  /**
   * Get QR code data URL for table
   */
  async getQrCodeDataUrl(id: string): Promise<string> {
    const table = await this.findOne(id);

    if (!table.qrToken) {
      throw new BadRequestException('QR code not generated for this table');
    }

    const url = this.qrService.generateQrUrl(table.qrToken);
    return this.qrService.generateQrCodePng(url);
  }

  /**
   * Verify QR token from customer scan
   */
  async verifyQrToken(token: string): Promise<{ tableId: string; table: TableEntity }> {
    try {
      const payload = await this.qrService.verifyQrToken(token);
      const table = await this.findOne(payload.tableId);

      // Check if token matches current table token (not invalidated)
      if (table.qrToken !== token) {
        throw new BadRequestException(
          'This QR code is no longer valid. Please ask staff for assistance.',
        );
      }

      // Check if table is available or already occupied
      if (table.status === 'inactive') {
        throw new BadRequestException('This table is currently inactive');
      }

      // Mark table as occupied when customer scans QR
      // Update if status is available or reserved (not already occupied)
      if (table.status === TableStatus.AVAILABLE || table.status === TableStatus.RESERVED) {
        console.log(`[TableService] Setting table ${table.tableNumber} status from ${table.status} to occupied`);
        table.status = TableStatus.OCCUPIED;
        await this.tableRepository.save(table);
      }

      return { tableId: table.id, table };
    } catch (error) {
      throw new BadRequestException(
        error.message || 'Invalid QR code. Please ask staff for assistance.',
      );
    }
  }

  /**
   * Release table - set status back to AVAILABLE after customer leaves/pays
   */
  async releaseTable(tableId: string): Promise<TableEntity> {
    const table = await this.findOne(tableId);
    
    if (table.status === 'occupied') {
      table.status = 'available' as any;
      return this.tableRepository.save(table);
    }
    
    return table;
  }
}
