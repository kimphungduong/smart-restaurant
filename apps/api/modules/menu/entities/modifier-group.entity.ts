import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ModifierOptionEntity } from './modifier-option.entity';
import { MenuItemEntity } from './menu-item.entity';

export enum ModifierSelectionType {
  SINGLE = 'single',
  MULTIPLE = 'multiple',
}

export enum ModifierStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Entity('modifier_groups')
export class ModifierGroupEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 80 })
  name: string;

  @Column({
    name: 'selection_type',
    type: 'varchar',
    length: 20,
    default: ModifierSelectionType.SINGLE,
  })
  selectionType: ModifierSelectionType;

  @Column({ name: 'is_required', type: 'boolean', default: false })
  isRequired: boolean;

  @Column({ name: 'min_selections', type: 'int', default: 0 })
  minSelections: number;

  @Column({ name: 'max_selections', type: 'int', nullable: true })
  maxSelections?: number;

  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: ModifierStatus.ACTIVE,
  })
  status: ModifierStatus;

  @OneToMany(() => ModifierOptionEntity, (option) => option.group, { cascade: true })
  options: ModifierOptionEntity[];

  @ManyToMany(() => MenuItemEntity, (item) => item.modifierGroups)
  menuItems: MenuItemEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
