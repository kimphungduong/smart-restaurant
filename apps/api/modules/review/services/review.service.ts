import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewEntity } from '../entities/review.entity';
import { CreateReviewDto } from '../dtos/create-review.dto';
import { CreateBulkReviewDto } from '../dtos/create-bulk-review.dto';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(ReviewEntity)
    private readonly reviewRepository: Repository<ReviewEntity>,
  ) {}

  async create(createReviewDto: CreateReviewDto): Promise<ReviewEntity> {
    const review = this.reviewRepository.create(createReviewDto);
    return this.reviewRepository.save(review);
  }

  async createBulk(createBulkReviewDto: CreateBulkReviewDto): Promise<ReviewEntity[]> {
    try {
      const { orderId, tags, items } = createBulkReviewDto;
      
      console.log('Creating bulk reviews:', { orderId, itemsCount: items?.length });
      
      const reviews = items.map(item => 
        this.reviewRepository.create({
          orderId,
          menuItemId: item.menuItemId,
          rating: item.rating,
          comment: item.comment,
          tags: tags || [],
          images: item.images || [],
        })
      );

      const savedReviews = await this.reviewRepository.save(reviews);
      console.log('Reviews saved successfully:', savedReviews.length);
      return savedReviews;
    } catch (error) {
      console.error('Error creating bulk reviews:', error);
      throw error;
    }
  }

  async findByMenuItem(menuItemId: string): Promise<ReviewEntity[]> {
    return this.reviewRepository.find({
      where: { menuItemId },
      relations: ['order'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByOrder(orderId: string): Promise<ReviewEntity[]> {
    return this.reviewRepository.find({
      where: { orderId },
      relations: ['menuItem'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAverageRating(menuItemId: string): Promise<{ average: number; count: number }> {
    const result = await this.reviewRepository
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'average')
      .addSelect('COUNT(review.id)', 'count')
      .where('review.menu_item_id = :menuItemId', { menuItemId })
      .getRawOne();

    return {
      average: parseFloat(result.average) || 0,
      count: parseInt(result.count) || 0,
    };
  }

  async findByMenuItemWithUser(menuItemId: string): Promise<any[]> {
    const reviews = await this.reviewRepository
      .createQueryBuilder('review')
      .leftJoin('review.order', 'order')
      .leftJoin('order.user', 'user')
      .select([
        'review.id',
        'review.orderId',
        'review.menuItemId',
        'review.rating',
        'review.comment',
        'review.tags',
        'review.images',
        'review.createdAt',
        'user.id',
        'user.fullName',
        'user.avatar',
      ])
      .where('review.menu_item_id = :menuItemId', { menuItemId })
      .orderBy('review.createdAt', 'DESC')
      .getRawMany();

    // Transform raw results to a cleaner structure
    return reviews.map(r => ({
      id: r.review_id,
      orderId: r.review_orderId || r.review_order_id,
      menuItemId: r.review_menuItemId || r.review_menu_item_id,
      rating: r.review_rating,
      comment: r.review_comment,
      tags: r.review_tags,
      images: r.review_images,
      createdAt: r.review_createdAt || r.review_created_at,
      user: r.user_id ? {
        id: r.user_id,
        fullName: r.user_fullName || r.user_full_name,
        avatar: r.user_avatar,
      } : null,
    }));
  }

  async getRatingDistribution(menuItemId: string): Promise<{ [key: number]: number }> {
    const result = await this.reviewRepository
      .createQueryBuilder('review')
      .select('review.rating', 'rating')
      .addSelect('COUNT(review.id)', 'count')
      .where('review.menu_item_id = :menuItemId', { menuItemId })
      .groupBy('review.rating')
      .getRawMany();

    // Initialize with zeros for all ratings
    const distribution: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const row of result) {
      distribution[row.rating] = parseInt(row.count);
    }
    return distribution;
  }

  async findAll(): Promise<ReviewEntity[]> {
    return this.reviewRepository.find({
      relations: ['order', 'menuItem'],
      order: { createdAt: 'DESC' },
    });
  }
}
