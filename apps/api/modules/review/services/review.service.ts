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
    const { orderId, tags, items } = createBulkReviewDto;
    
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

    return this.reviewRepository.save(reviews);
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

  async findAll(): Promise<ReviewEntity[]> {
    return this.reviewRepository.find({
      relations: ['order', 'menuItem'],
      order: { createdAt: 'DESC' },
    });
  }
}
