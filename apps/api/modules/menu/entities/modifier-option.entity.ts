import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

// Use forward reference to avoid circular dependency
@Entity('modifier_options')
export class ModifierOptionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'group_id', type: 'uuid' })
  groupId: string;

  @ManyToOne('ModifierGroupEntity', 'options', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'group_id' })
  group: any;

  @Column({ length: 80 })
  name: string;

  @Column({
    name: 'price_adjustment',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  priceAdjustment: number;

  @Column({
    name: 'price_adjustment_type',
    type: 'varchar',
    length: 20,
    default: 'fixed',
  })
  priceAdjustmentType: 'fixed' | 'percentage';

  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'active',
  })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}

