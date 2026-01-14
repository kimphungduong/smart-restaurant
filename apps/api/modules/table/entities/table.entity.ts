import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum TableStatus {
  AVAILABLE = 'available',   // Trống, sẵn sàng phục vụ
  OCCUPIED = 'occupied',      // Đang có khách
  RESERVED = 'reserved',      // Đã đặt trước
  INACTIVE = 'inactive',      // Ngừng hoạt động (bảo trì, không sử dụng)
}

@Entity('tables')
export class TableEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'table_number', unique: true, length: 50 })
  tableNumber: string;

  @Column({ type: 'int' })
  capacity: number;

  @Column({ length: 100, nullable: true })
  location?: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: TableStatus.AVAILABLE,
  })
  status: TableStatus;

  @Column({ name: 'qr_token', length: 500, nullable: true })
  qrToken?: string;

  @Column({ name: 'qr_token_created_at', type: 'timestamp', nullable: true })
  qrTokenCreatedAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
