import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

export class OrderItemModifierDto {
  @IsString()
  groupId: string;

  @IsString()
  groupName: string;

  @IsString()
  optionId: string;

  @IsString()
  optionName: string;

  @IsNumber()
  priceAdjustment: number;
}

export class CreateOrderItemDto {
  @IsUUID()
  itemId: string;

  @IsString()
  name: string; // Including name for redundancy/history

  @IsNumber()
  quantity: number;

  @IsNumber()
  price: number;

  @IsArray()
  @IsOptional()
  modifiers?: OrderItemModifierDto[];

  @IsString()
  @IsOptional()
  specialInstructions?: string;
}

export class CreateOrderDto {
  @IsOptional()
  @IsString()
  tableId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @IsOptional()
  @IsString()
  notes?: string;
}
