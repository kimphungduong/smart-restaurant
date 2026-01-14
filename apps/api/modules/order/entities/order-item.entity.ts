import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrderEntity } from './order.entity';
import { MenuItemEntity } from '../../menu/entities/menu-item.entity';

export enum OrderItemStatus {
  PENDING = 'pending',       // Chờ waiter xác nhận
  ACCEPTED = 'accepted',     // Waiter đã xác nhận, chờ bếp
  PREPARING = 'preparing',   // Đang chuẩn bị
  READY = 'ready',           // Đã xong, chờ phục vụ
  SERVED = 'served',         // Đã phục vụ
  CANCELLED = 'cancelled',   // Đã hủy
  QUEUED = 'queued',
  COOKING = 'cooking',
}

@Entity('order_items')
export class OrderItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId: string;

  @ManyToOne(() => OrderEntity, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: OrderEntity;

  @Column({ name: 'menu_item_id', type: 'uuid' })
  menuItemId: string;

  @ManyToOne(() => MenuItemEntity)
  @JoinColumn({ name: 'menu_item_id' })
  menuItem: MenuItemEntity;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  price: number;

  @Column({
    type: 'enum',
    enum: OrderItemStatus,
    default: OrderItemStatus.QUEUED,
  })
  status: OrderItemStatus;

  @Column({ type: 'jsonb', nullable: true, default: [] })
  modifiers: any[];

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({
    type: 'enum',
    enum: OrderItemStatus,
    default: OrderItemStatus.PENDING,
  })

  @Column({ name: 'batch_id', type: 'uuid', nullable: true })
  batchId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
