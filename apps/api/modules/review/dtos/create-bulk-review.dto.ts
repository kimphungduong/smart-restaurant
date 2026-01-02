import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional } from 'class-validator';
import { CreateReviewDto } from './create-review.dto';

export class CreateBulkReviewDto {
  @ApiProperty({ description: 'Order ID', example: '550e8400-e29b-41d4-a716-446655440000' })
  orderId: string;

  @ApiPropertyOptional({ description: 'Overall comment for the order' })
  @IsOptional()
  overallComment?: string;

  @ApiPropertyOptional({ description: 'Overall tags', example: ['Ngon miệng', 'Dịch vụ nhanh'] })
  @IsArray()
  @IsOptional()
  tags?: string[];

  @ApiProperty({ description: 'Individual item reviews', type: [Object] })
  items: {
    menuItemId: string;
    rating: number;
    comment?: string;
    images?: string[]; // Image URLs for this item
  }[];
}
