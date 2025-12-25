import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuCategoryEntity, CategoryStatus } from '../entities/menu-category.entity';
import { CreateCategoryDto, UpdateCategoryDto } from '../dtos';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(MenuCategoryEntity)
    private readonly categoryRepo: Repository<MenuCategoryEntity>,
  ) {}

  async findAll(sortBy: string = 'displayOrder', sortOrder: 'ASC' | 'DESC' = 'ASC') {
    const categories = await this.categoryRepo.find({
      where: { isDeleted: false },
      order: { [sortBy]: sortOrder },
      relations: ['items'],
    });

    return categories.map((cat) => ({
      ...cat,
      itemCount: cat.items?.filter((item) => !item.isDeleted).length || 0,
    }));
  }

  async findOne(id: string) {
    const category = await this.categoryRepo.findOne({
      where: { id, isDeleted: false },
      relations: ['items'],
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    // Check unique name
    const existing = await this.categoryRepo.findOne({
      where: { name: dto.name, isDeleted: false },
    });

    if (existing) {
      throw new ConflictException(`Category with name "${dto.name}" already exists`);
    }

    const category = this.categoryRepo.create({
      name: dto.name,
      description: dto.description,
      displayOrder: dto.displayOrder ?? 0,
      status: dto.status ?? CategoryStatus.ACTIVE,
    });

    return this.categoryRepo.save(category);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);

    // Check unique name if changed
    if (dto.name && dto.name !== category.name) {
      const existing = await this.categoryRepo.findOne({
        where: { name: dto.name, isDeleted: false },
      });
      if (existing) {
        throw new ConflictException(`Category with name "${dto.name}" already exists`);
      }
    }

    Object.assign(category, dto);
    return this.categoryRepo.save(category);
  }

  async updateStatus(id: string, status: CategoryStatus) {
    const category = await this.findOne(id);
    category.status = status;
    return this.categoryRepo.save(category);
  }

  async softDelete(id: string) {
    const category = await this.findOne(id);
    
    // Check if category has active items
    const activeItemCount = category.items?.filter(
      (item) => !item.isDeleted && item.status === 'available',
    ).length || 0;

    if (activeItemCount > 0) {
      throw new ConflictException(
        `Cannot delete category with ${activeItemCount} active items. Please move or deactivate items first.`,
      );
    }

    category.isDeleted = true;
    return this.categoryRepo.save(category);
  }
}
