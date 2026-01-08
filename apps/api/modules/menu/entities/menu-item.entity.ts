import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { MenuCategoryEntity } from './menu-category.entity';
import { MenuItemPhotoEntity } from './menu-item-photo.entity';
import { ModifierGroupEntity } from './modifier-group.entity';

export enum MenuItemStatus {
  AVAILABLE = 'available',
  UNAVAILABLE = 'unavailable',
  SOLD_OUT = 'sold_out',
}

@Entity('menu_items')
export class MenuItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'category_id', type: 'uuid', update: false })
  categoryId: string;

  @ManyToOne(() => MenuCategoryEntity, (category) => category.items)
  @JoinColumn({ name: 'category_id' })
  category: MenuCategoryEntity;

  @Column({ length: 80 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'image_url', type: 'text', nullable: true })
  imageUrl?: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  price: number;

  @Column({ name: 'prep_time_minutes', type: 'int', nullable: true, default: 0 })
  prepTimeMinutes?: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: MenuItemStatus.AVAILABLE,
  })
  status: MenuItemStatus;

  @Column({ name: 'is_chef_recommended', type: 'boolean', default: false })
  isChefRecommended: boolean;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;

  @Column({ name: 'popularity_score', type: 'int', default: 0 })
  popularityScore: number;

  // null = not featured, 1-5 = position in carousel (1 = first)
  @Column({ name: 'featured_order', type: 'int', nullable: true, default: null })
  featuredOrder: number | null;

  @Column({ name: 'total_quantity_ordered', type: 'int', default: 0 })
  totalQuantityOrdered: number;

  @OneToMany(() => MenuItemPhotoEntity, (photo) => photo.menuItem, { cascade: true })
  photos: MenuItemPhotoEntity[];

  @ManyToMany(() => ModifierGroupEntity, (group) => group.menuItems)
  @JoinTable({
    name: 'menu_item_modifier_groups',
    joinColumn: { name: 'menu_item_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'group_id', referencedColumnName: 'id' },
  })
  modifierGroups: ModifierGroupEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}

