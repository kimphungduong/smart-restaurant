import { Expose, Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';

export class OrderItemModifierDto {
  @Expose()
  @IsString()
  groupId: string;

  @Expose()
  @IsString()
  groupName: string;

  @Expose()
  @IsString()
  optionId: string;

  @Expose()
  @IsString()
  optionName: string;

  @Expose()
  @IsNumber()
  priceAdjustment: number;
}

export class CreateOrderItemDto {
  @Expose()
  @IsUUID()
  itemId: string;

  @Expose()
  @IsString()
  name: string; // Including name for redundancy/history

  @Expose()
  @IsNumber()
  quantity: number;

  @Expose()
  @IsNumber()
  price: number;

  @Expose()
  @IsArray()
  @IsOptional()
  modifiers?: OrderItemModifierDto[];

  @Expose()
  @IsString()
  @IsOptional()
  specialInstructions?: string;
}

export class CreateOrderDto {
  @Expose()
  @IsOptional()
  @IsString()
  tableId?: string;

  @Expose()
  @IsOptional()
  @IsUUID()
  userId?: string;

  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @Expose()
  @IsOptional()
  @IsString()
  notes?: string;
}
