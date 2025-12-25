import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ModifierGroupEntity, ModifierStatus } from '../entities/modifier-group.entity';
import { ModifierOptionEntity } from '../entities/modifier-option.entity';
import { MenuItemEntity } from '../entities/menu-item.entity';
import { CreateModifierGroupDto, UpdateModifierGroupDto } from '../dtos/modifier-group.dto';
import { CreateModifierOptionDto, UpdateModifierOptionDto } from '../dtos/modifier-option.dto';

@Injectable()
export class ModifierService {
  constructor(
    @InjectRepository(ModifierGroupEntity)
    private readonly groupRepo: Repository<ModifierGroupEntity>,
    @InjectRepository(ModifierOptionEntity)
    private readonly optionRepo: Repository<ModifierOptionEntity>,
    @InjectRepository(MenuItemEntity)
    private readonly itemRepo: Repository<MenuItemEntity>,
  ) {}

  // ========== Modifier Groups ==========

  async findAllGroups(): Promise<ModifierGroupEntity[]> {
    return this.groupRepo.find({
      relations: ['options'],
      order: { displayOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  async findGroupById(id: string): Promise<ModifierGroupEntity> {
    const group = await this.groupRepo.findOne({
      where: { id },
      relations: ['options'],
    });

    if (!group) {
      throw new NotFoundException(`Modifier group with ID ${id} not found`);
    }

    return group;
  }

  async createGroup(dto: CreateModifierGroupDto): Promise<ModifierGroupEntity> {
    const group = this.groupRepo.create({
      name: dto.name,
      selectionType: dto.selectionType,
      isRequired: dto.isRequired ?? false,
      minSelections: dto.minSelections ?? 0,
      maxSelections: dto.maxSelections,
      displayOrder: dto.displayOrder ?? 0,
      status: dto.status ?? ModifierStatus.ACTIVE,
    });

    return this.groupRepo.save(group);
  }

  async updateGroup(id: string, dto: UpdateModifierGroupDto): Promise<ModifierGroupEntity> {
    const group = await this.findGroupById(id);
    Object.assign(group, dto);
    return this.groupRepo.save(group);
  }

  async deleteGroup(id: string): Promise<void> {
    const group = await this.findGroupById(id);
    await this.groupRepo.remove(group);
  }

  // ========== Modifier Options ==========

  async findOptionsByGroup(groupId: string): Promise<ModifierOptionEntity[]> {
    return this.optionRepo.find({
      where: { groupId },
      order: { displayOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  async createOption(groupId: string, dto: CreateModifierOptionDto): Promise<ModifierOptionEntity> {
    // Verify group exists
    await this.findGroupById(groupId);

    const option = this.optionRepo.create({
      groupId,
      name: dto.name,
      priceAdjustment: dto.priceAdjustment ?? 0,
      displayOrder: dto.displayOrder ?? 0,
      status: dto.status ?? ModifierStatus.ACTIVE,
    });

    return this.optionRepo.save(option);
  }

  async updateOption(optionId: string, dto: UpdateModifierOptionDto): Promise<ModifierOptionEntity> {
    const option = await this.optionRepo.findOne({ where: { id: optionId } });

    if (!option) {
      throw new NotFoundException(`Modifier option with ID ${optionId} not found`);
    }

    Object.assign(option, dto);
    return this.optionRepo.save(option);
  }

  async deleteOption(optionId: string): Promise<void> {
    const option = await this.optionRepo.findOne({ where: { id: optionId } });

    if (!option) {
      throw new NotFoundException(`Modifier option with ID ${optionId} not found`);
    }

    await this.optionRepo.remove(option);
  }

  // ========== Attach/Detach Groups to Items ==========

  async getItemModifiers(itemId: string): Promise<ModifierGroupEntity[]> {
    const item = await this.itemRepo.findOne({
      where: { id: itemId, isDeleted: false },
      relations: ['modifierGroups', 'modifierGroups.options'],
    });

    if (!item) {
      throw new NotFoundException(`Menu item with ID ${itemId} not found`);
    }

    return item.modifierGroups || [];
  }

  async attachGroupsToItem(itemId: string, groupIds: string[]): Promise<MenuItemEntity> {
    const item = await this.itemRepo.findOne({
      where: { id: itemId, isDeleted: false },
      relations: ['modifierGroups'],
    });

    if (!item) {
      throw new NotFoundException(`Menu item with ID ${itemId} not found`);
    }

    const groups = await this.groupRepo.findByIds(groupIds);

    if (groups.length !== groupIds.length) {
      throw new BadRequestException('One or more modifier groups not found');
    }

    item.modifierGroups = groups;
    return this.itemRepo.save(item);
  }

  async detachGroupFromItem(itemId: string, groupId: string): Promise<MenuItemEntity> {
    const item = await this.itemRepo.findOne({
      where: { id: itemId, isDeleted: false },
      relations: ['modifierGroups'],
    });

    if (!item) {
      throw new NotFoundException(`Menu item with ID ${itemId} not found`);
    }

    item.modifierGroups = (item.modifierGroups || []).filter(g => g.id !== groupId);
    return this.itemRepo.save(item);
  }
}
