import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { MenuItemEntity, MenuItemStatus } from '../entities/menu-item.entity';
import { MenuCategoryEntity } from '../entities/menu-category.entity';
import { CreateMenuItemDto, UpdateMenuItemDto, QueryMenuItemsDto } from '../dtos';

@Injectable()
export class MenuItemService {
  constructor(
    @InjectRepository(MenuItemEntity)
    private readonly itemRepo: Repository<MenuItemEntity>,
    @InjectRepository(MenuCategoryEntity)
    private readonly categoryRepo: Repository<MenuCategoryEntity>,
  ) {}

  async findAll(query: QueryMenuItemsDto) {
    const { search, categoryId, status, sortBy = 'createdAt', sortOrder = 'DESC', page = 1, limit = 10 } = query;

    const where: FindOptionsWhere<MenuItemEntity> = { isDeleted: false };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (status) {
      where.status = status;
    }

    const queryBuilder = this.itemRepo.createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .where('item.isDeleted = :isDeleted', { isDeleted: false });
    
    // Add filtering for featured items
    if (query.isFeatured) {
        queryBuilder.andWhere('item.featuredOrder IS NOT NULL AND item.featuredOrder > 0');
    }

    if (categoryId) {
      queryBuilder.andWhere('item.categoryId = :categoryId', { categoryId });
    }

    if (status) {
      queryBuilder.andWhere('item.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere('item.name ILIKE :search', { search: `%${search}%` });
    }

    // Sorting
    // Sorting
    if (sortBy === 'name') {
      // Use addSelect to create a virtual column for sorting to avoid TypeORM parsing errors
      queryBuilder.addSelect('LOWER(item.name)', 'lower_name');
      queryBuilder.orderBy('lower_name', sortOrder);
    } else {
      const sortColumn = sortBy === 'price' ? 'item.price' : 'item.createdAt';
      queryBuilder.orderBy(sortColumn, sortOrder);
    }
    
    // Secondary sort to ensure stability
    queryBuilder.addOrderBy('item.id', 'DESC');

    // Pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const item = await this.itemRepo.findOne({
      where: { id, isDeleted: false },
      relations: ['category'],
    });

    if (!item) {
      throw new NotFoundException(`Menu item with ID ${id} not found`);
    }

    return item;
  }

  async create(dto: CreateMenuItemDto) {
    // Validate category exists
    const category = await this.categoryRepo.findOne({
      where: { id: dto.categoryId, isDeleted: false },
    });

    if (!category) {
      throw new BadRequestException(`Category with ID ${dto.categoryId} not found`);
    }

    const item = this.itemRepo.create({
      categoryId: dto.categoryId,
      name: dto.name,
      price: dto.price,
      description: dto.description,
      imageUrl: dto.imageUrl,
      prepTimeMinutes: dto.prepTimeMinutes ?? 0,
      status: dto.status ?? MenuItemStatus.AVAILABLE,
      isChefRecommended: dto.isChefRecommended ?? false,
    });

    const savedItem = await this.itemRepo.save(item);

    // Return with category relation
    return this.findOne(savedItem.id);
  }

  async update(id: string, dto: UpdateMenuItemDto) {
    const item = await this.findOne(id);

    // Use Raw SQL to force update the Foreign Key
    // This bypasses TypeORM's entity metadata/relation complexity completely
    if (dto.categoryId) {
        // Validate existence first
        const category = await this.categoryRepo.findOne({
            where: { id: dto.categoryId, isDeleted: false },
        });
        if (!category) {
            throw new BadRequestException(`Category with ID ${dto.categoryId} not found`);
        }

        // Direct SQL update
        await this.itemRepo.query(
            `UPDATE menu_items SET category_id = $1 WHERE id = $2`,
            [dto.categoryId, id]
        );
    }

    // Now update other primitive properties
    const { categoryId, ...primitiveProps } = dto;
    
    // Only update primitive props if there are any
    if (Object.keys(primitiveProps).length > 0) {
        await this.itemRepo.update(id, primitiveProps);
    }
    
    // Return fresh updated item
    return this.findOne(id);
  }

  async updateStatus(id: string, status: MenuItemStatus) {
    const item = await this.findOne(id);
    item.status = status;
    return this.itemRepo.save(item);
  }

  async softDelete(id: string) {
    const item = await this.findOne(id);
    item.isDeleted = true;
    return this.itemRepo.save(item);
  }

  /**
   * Set or unset featured order for carousel display
   * @param id Menu item ID
   * @param featuredOrder Position in carousel (1-5), or null to remove from carousel
   */
  async setFeaturedOrder(id: string, featuredOrder: number | null) {
    const item = await this.findOne(id);
    
    if (featuredOrder !== null && (featuredOrder < 1 || featuredOrder > 5)) {
      throw new BadRequestException('Featured order must be between 1 and 5');
    }
    
    item.featuredOrder = featuredOrder;
    return this.itemRepo.save(item);
  }

  /**
   * Get all featured items (for admin view)
   */
  async getFeaturedItems() {
    return this.itemRepo.find({
      where: { isDeleted: false },
      order: { featuredOrder: 'ASC' },
      relations: ['category'],
    });
  }
}
