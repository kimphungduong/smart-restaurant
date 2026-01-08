import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { MenuItemEntity, MenuItemStatus } from '../entities/menu-item.entity';
import { MenuCategoryEntity, CategoryStatus } from '../entities/menu-category.entity';
import { QueryGuestMenuDto } from '../dtos/query-guest-menu.dto';

export interface GuestMenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  prepTimeMinutes?: number;
  status: MenuItemStatus;
  isChefRecommended: boolean;
  primaryPhoto?: string;
  photos?: string[]; // Added photos array
  category: {
    id: string;
    name: string;
  };
  modifierGroups: Array<{
    id: string;
    name: string;
    selectionType: string;
    isRequired: boolean;
    minSelections: number;
    maxSelections?: number;
    options: Array<{
      id: string;
      name: string;
      priceAdjustment: number;
      priceAdjustmentType: 'fixed' | 'percentage';
    }>;
  }>;
}

export interface GuestMenuResponse {
  categories: Array<{
    id: string;
    name: string;
    description?: string;
    displayOrder: number;
  }>;
  items: GuestMenuItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class GuestMenuService {
  constructor(
    @InjectRepository(MenuItemEntity)
    private readonly itemRepo: Repository<MenuItemEntity>,
    @InjectRepository(MenuCategoryEntity)
    private readonly categoryRepo: Repository<MenuCategoryEntity>,
  ) {}

  async getGuestMenu(query: QueryGuestMenuDto): Promise<GuestMenuResponse> {
    const { q, categoryId, sort, chefRecommended, page = 1, limit = 20 } = query;

    // Get active categories
    const categories = await this.categoryRepo.find({
      where: { status: CategoryStatus.ACTIVE, isDeleted: false },
      order: { displayOrder: 'ASC', name: 'ASC' },
      select: ['id', 'name', 'description', 'displayOrder'],
    });

    // Build items query - only available/sold_out items from active categories
    const qb = this.itemRepo.createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoinAndSelect('item.photos', 'photos')
      .leftJoinAndSelect('item.modifierGroups', 'modifierGroups', 'modifierGroups.status = :activeStatus', { activeStatus: 'active' })
      .leftJoinAndSelect('modifierGroups.options', 'options', 'options.status = :activeStatus', { activeStatus: 'active' })
      .where('item.isDeleted = :isDeleted', { isDeleted: false })
      .andWhere('item.status IN (:...statuses)', { statuses: [MenuItemStatus.AVAILABLE, MenuItemStatus.SOLD_OUT] })
      .andWhere('category.status = :categoryStatus', { categoryStatus: CategoryStatus.ACTIVE })
      .andWhere('category.isDeleted = :categoryDeleted', { categoryDeleted: false });

    // Apply filters
    if (q) {
      qb.andWhere('item.name ILIKE :search', { search: `%${q}%` });
    }

    if (categoryId) {
      qb.andWhere('item.categoryId = :categoryId', { categoryId });
    }

    if (chefRecommended) {
      qb.andWhere('item.isChefRecommended = :chefRecommended', { chefRecommended: true });
    }

    // Apply sorting
    switch (sort) {
      case 'price_asc':
        qb.orderBy('item.price', 'ASC');
        break;
      case 'price_desc':
        qb.orderBy('item.price', 'DESC');
        break;
      case 'name':
        qb.orderBy('item.name', 'ASC');
        break;
      case 'popularity':
        // Sort by total quantity ordered (most ordered first)
        qb.orderBy('item.totalQuantityOrdered', 'DESC');
        break;
      default:
        qb.orderBy('category.displayOrder', 'ASC')
          .addOrderBy('item.createdAt', 'DESC');
    }

    // Pagination
    const skip = (page - 1) * limit;
    qb.skip(skip).take(limit);

    const [items, total] = await qb.getManyAndCount();

    // Transform items for guest consumption
    const transformedItems: GuestMenuItem[] = items.map(item => {
      const primaryPhoto = item.photos?.find(p => p.isPrimary)?.url
        || item.photos?.[0]?.url
        || item.imageUrl;

      return {
        id: item.id,
        name: item.name,
        description: item.description,
        price: Number(item.price),
        prepTimeMinutes: item.prepTimeMinutes,
        status: item.status,
        isChefRecommended: item.isChefRecommended,
        primaryPhoto,
        photos: item.photos?.map(p => p.url) || [],
        category: {
          id: item.category.id,
          name: item.category.name,
        },
        modifierGroups: (item.modifierGroups || []).map(group => ({
          id: group.id,
          name: group.name,
          selectionType: group.selectionType,
          isRequired: group.isRequired,
          minSelections: group.minSelections,
          maxSelections: group.maxSelections,
          options: (group.options || []).map(opt => ({
            id: opt.id,
            name: opt.name,
            priceAdjustment: Number(opt.priceAdjustment),
            priceAdjustmentType: opt.priceAdjustmentType || 'fixed',
          })),
        })),
      };
    });

    return {
      categories,
      items: transformedItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get featured items for carousel (items with featuredOrder > 0)
   */
  async getFeaturedItems(limit: number = 5): Promise<GuestMenuItem[]> {
    const items = await this.itemRepo.createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoinAndSelect('item.photos', 'photos')
      .where('item.isDeleted = :isDeleted', { isDeleted: false })
      .andWhere('item.status = :status', { status: MenuItemStatus.AVAILABLE })
      .andWhere('item.featuredOrder IS NOT NULL')
      .andWhere('item.featuredOrder > 0')
      .orderBy('item.featuredOrder', 'ASC')
      .take(limit)
      .getMany();

    return items.map(item => {
      const primaryPhoto = item.photos?.find(p => p.isPrimary)?.url
        || item.photos?.[0]?.url
        || item.imageUrl;

      return {
        id: item.id,
        name: item.name,
        description: item.description,
        price: Number(item.price),
        prepTimeMinutes: item.prepTimeMinutes,
        status: item.status,
        isChefRecommended: item.isChefRecommended,
        primaryPhoto,
        category: {
          id: item.category.id,
          name: item.category.name,
        },
        modifierGroups: [],
      };
    });
  }

  async getGuestMenuItem(id: string): Promise<GuestMenuItem> {
    const item = await this.itemRepo.createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoinAndSelect('item.photos', 'photos')
      .leftJoinAndSelect('item.modifierGroups', 'modifierGroups', 'modifierGroups.status = :activeStatus', { activeStatus: 'active' })
      .leftJoinAndSelect('modifierGroups.options', 'options', 'options.status = :activeStatus', { activeStatus: 'active' })
      .where('item.id = :id', { id })
      .andWhere('item.isDeleted = :isDeleted', { isDeleted: false })
      .andWhere('item.status IN (:...statuses)', { statuses: [MenuItemStatus.AVAILABLE, MenuItemStatus.SOLD_OUT] })
      .getOne();

    if (!item) {
      throw new Error(`Menu item with ID ${id} not found`);
    }

    const primaryPhoto = item.photos?.find(p => p.isPrimary)?.url
      || item.photos?.[0]?.url
      || item.imageUrl;

    return {
      id: item.id,
      name: item.name,
      description: item.description,
      price: Number(item.price),
      prepTimeMinutes: item.prepTimeMinutes,
      status: item.status,
      isChefRecommended: item.isChefRecommended,
      primaryPhoto,
      photos: item.photos?.map(p => p.url) || [],
      category: {
        id: item.category?.id,
        name: item.category?.name,
      },
      modifierGroups: (item.modifierGroups || []).map(group => ({
        id: group.id,
        name: group.name,
        selectionType: group.selectionType,
        isRequired: group.isRequired,
        minSelections: group.minSelections,
        maxSelections: group.maxSelections,
        options: (group.options || []).map(opt => ({
          id: opt.id,
          name: opt.name,
          priceAdjustment: Number(opt.priceAdjustment),
          priceAdjustmentType: opt.priceAdjustmentType || 'fixed',
        })),
      })),
    };
  }
}
