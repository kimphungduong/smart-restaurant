import { Expose, Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReviewItemDto {
  @ApiProperty({ description: 'Menu Item ID' })
  @IsUUID()
  @IsNotEmpty()
  @Expose()
  menuItemId: string;

  @ApiProperty({ description: 'Rating from 1 to 5', minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  @Expose()
  rating: number;

  @ApiPropertyOptional({ description: 'Review comment' })
  @IsString()
  @IsOptional()
  @Expose()
  comment?: string;

  @ApiPropertyOptional({ description: 'Image URLs' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @Expose()
  images?: string[];
}

export class CreateBulkReviewDto {
  @ApiProperty({ description: 'Order ID' })
  @IsUUID()
  @IsNotEmpty()
  @Expose()
  orderId: string;

  @ApiPropertyOptional({ description: 'Overall comment for the order' })
  @IsString()
  @IsOptional()
  @Expose()
  overallComment?: string;

  @ApiPropertyOptional({ description: 'Overall tags' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @Expose()
  tags?: string[];

  @ApiProperty({ description: 'Individual item reviews', type: [ReviewItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReviewItemDto)
  @Expose()
  items: ReviewItemDto[];
}
