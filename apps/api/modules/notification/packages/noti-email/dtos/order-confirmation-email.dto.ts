import { Expose, Type } from 'class-transformer';
import { IsArray, IsDate, IsNotEmpty, IsNumber, IsString, ValidateNested } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class OrderItemDto {
  @Expose()
  @ApiProperty({
    description: 'Item name',
    example: 'Phở bò',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @Expose()
  @ApiProperty({
    description: 'Item quantity',
    example: 2,
  })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @Expose()
  @ApiProperty({
    description: 'Item price',
    example: 50000,
  })
  @IsNumber()
  @IsNotEmpty()
  price: number;
}

export class OrderConfirmationEmailDto {
  @Expose()
  @ApiProperty({
    description: 'Customer email address',
    example: 'customer@example.com',
  })
  @IsString()
  @IsNotEmpty()
  to: string;

  @Expose()
  @ApiProperty({
    description: 'Order number',
    example: 'ORD-2025-001',
  })
  @IsString()
  @IsNotEmpty()
  orderNumber: string;

  @Expose()
  @ApiProperty({
    description: 'Customer name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @Expose()
  @ApiProperty({
    description: 'Order items',
    type: [OrderItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @Expose()
  @ApiProperty({
    description: 'Total order amount',
    example: 500000,
  })
  @IsNumber()
  @IsNotEmpty()
  totalAmount: number;

  @Expose()
  @ApiProperty({
    description: 'Order date',
    example: '2026-01-13T10:30:00Z',
  })
  @IsDate()
  @Type(() => Date)
  orderDate: Date;
}
