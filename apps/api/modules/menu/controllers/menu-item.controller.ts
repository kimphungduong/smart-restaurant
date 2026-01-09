import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { MenuItemService } from '../services/menu-item.service';
import { CreateMenuItemDto, UpdateMenuItemDto, QueryMenuItemsDto } from '../dtos';
import { MenuItemStatus } from '../entities/menu-item.entity';

@Controller('api/admin/menu/items')
export class MenuItemController {
  constructor(private readonly menuItemService: MenuItemService) {}

  @Get()
  async findAll(@Query() query: QueryMenuItemsDto) {
    const result = await this.menuItemService.findAll(query);
    return {
      statusCode: 200,
      data: result.data,
      pagination: result.pagination,
      message: 'Success',
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const item = await this.menuItemService.findOne(id);
    return {
      statusCode: 200,
      data: item,
      message: 'Success',
    };
  }

  @Post()
  async create(@Body() dto: CreateMenuItemDto) {
    const item = await this.menuItemService.create(dto);
    return {
      statusCode: 201,
      data: item,
      message: 'Menu item created successfully',
    };
  }

  @Put(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMenuItemDto,
  ) {
    const item = await this.menuItemService.update(id, dto);
    return {
      statusCode: 200,
      data: item,
      message: 'Menu item updated successfully',
    };
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: MenuItemStatus,
  ) {
    const item = await this.menuItemService.updateStatus(id, status);
    return {
      statusCode: 200,
      data: item,
      message: 'Menu item status updated successfully',
    };
  }

  @Delete(':id')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    await this.menuItemService.softDelete(id);
    return {
      statusCode: 200,
      message: 'Menu item deleted successfully',
    };
  }

  @Patch(':id/featured')
  async setFeaturedOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('featuredOrder') featuredOrder: number | null,
  ) {
    const item = await this.menuItemService.setFeaturedOrder(id, featuredOrder);
    return {
      statusCode: 200,
      data: item,
      message: featuredOrder ? 'Item added to carousel' : 'Item removed from carousel',
    };
  }
}
