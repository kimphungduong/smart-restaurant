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
import { CategoryService } from '../services/category.service';
import { CreateCategoryDto, UpdateCategoryDto } from '../dtos';
import { CategoryStatus } from '../entities/menu-category.entity';

@Controller('api/admin/menu/categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  async findAll(
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ) {
    const categories = await this.categoryService.findAll(sortBy, sortOrder);
    return {
      statusCode: 200,
      data: categories,
      message: 'Success',
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const category = await this.categoryService.findOne(id);
    return {
      statusCode: 200,
      data: category,
      message: 'Success',
    };
  }

  @Post()
  async create(@Body() dto: CreateCategoryDto) {
    const category = await this.categoryService.create(dto);
    return {
      statusCode: 201,
      data: category,
      message: 'Category created successfully',
    };
  }

  @Put(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    const category = await this.categoryService.update(id, dto);
    return {
      statusCode: 200,
      data: category,
      message: 'Category updated successfully',
    };
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: CategoryStatus,
  ) {
    const category = await this.categoryService.updateStatus(id, status);
    return {
      statusCode: 200,
      data: category,
      message: 'Category status updated successfully',
    };
  }

  @Delete(':id')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    await this.categoryService.softDelete(id);
    return {
      statusCode: 200,
      message: 'Category deleted successfully',
    };
  }
}
