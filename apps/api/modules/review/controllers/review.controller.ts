import {
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { ReviewService } from '../services/review.service';
import { CreateReviewDto } from '../dtos/create-review.dto';
import { CreateBulkReviewDto } from '../dtos/create-bulk-review.dto';

@ApiTags('Reviews')
@Controller('api/reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @ApiOperation({ summary: 'Submit a single review' })
  @ApiBody({ type: CreateReviewDto })
  async create(@Body() createReviewDto: CreateReviewDto) {
    return this.reviewService.create(createReviewDto);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Submit multiple reviews for an order' })
  @ApiBody({ type: CreateBulkReviewDto })
  async createBulk(@Body() createBulkReviewDto: CreateBulkReviewDto) {
    return this.reviewService.createBulk(createBulkReviewDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reviews (admin)' })
  async findAll() {
    return this.reviewService.findAll();
  }

  @Get('menu-item/:menuItemId')
  @ApiOperation({ summary: 'Get reviews for a specific menu item' })
  @ApiParam({ name: 'menuItemId', description: 'Menu Item UUID' })
  async findByMenuItem(@Param('menuItemId') menuItemId: string) {
    const reviews = await this.reviewService.findByMenuItemWithUser(menuItemId);
    const stats = await this.reviewService.getAverageRating(menuItemId);
    const ratingDistribution = await this.reviewService.getRatingDistribution(menuItemId);
    return { reviews, stats: { ...stats, ratingDistribution } };
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: 'Get reviews for a specific order' })
  @ApiParam({ name: 'orderId', description: 'Order UUID' })
  async findByOrder(@Param('orderId') orderId: string) {
    return this.reviewService.findByOrder(orderId);
  }

  @Get('menu-item/:menuItemId/stats')
  @ApiOperation({ summary: 'Get average rating for a menu item' })
  @ApiParam({ name: 'menuItemId', description: 'Menu Item UUID' })
  async getStats(@Param('menuItemId') menuItemId: string) {
    return this.reviewService.getAverageRating(menuItemId);
  }
}
