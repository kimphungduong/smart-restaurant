import { Repository } from 'typeorm';

import { PasswordHash } from '@app/common';
import { PaginationQueryDto } from '@app/common/utils/dto/pagination-query.dto';
import { applyFiltersToQueryBuilder } from '@app/common/utils/filter';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { UserEntity } from '../entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async findByUsernameOrEmail(identifier: string): Promise<UserEntity | null> {
    return this.userRepo.findOne({
      where: [{ username: identifier }, { email: identifier }],
    });
  }

  async create(user: UserEntity): Promise<UserEntity> {
    const existingUser = await this.findByUsernameOrEmail(user.username);
    if (existingUser) {
      throw new BadRequestException('Username or email already exists');
    }

    return this.userRepo.save(user);
  }

  async update(id: string, data: Partial<UserEntity>): Promise<UserEntity> {
    const user = await this.userRepo.findOne({ where: { id } as any });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return this.userRepo.save(Object.assign(user, data));
  }

  async delete(id: string): Promise<void> {
    const user = await this.userRepo.findOneBy({ id });
    await this.userRepo.delete(user.id);
  }

  async getMetrics(): Promise<{ total: number; byStatus: Record<string, number> }> {
    const qb = this.userRepo.createQueryBuilder('user').select('COUNT(user.id)', 'total');
    const totalRaw = await qb.getRawOne();
    const total = Number(totalRaw?.total ?? 0);

    const byStatusRaw = await this.userRepo
      .createQueryBuilder('user')
      .select('user.status', 'status')
      .addSelect('COUNT(user.id)', 'count')
      .groupBy('user.status')
      .getRawMany();

    const byStatus: Record<string, number> = {};
    for (const row of byStatusRaw) {
      byStatus[String(row.status)] = Number(row.count);
    }

    return { total, byStatus };
  }

  async findByIds(ids: string[]): Promise<UserEntity[]> {
    if (!ids || ids.length === 0) return [];
    return this.userRepo
      .createQueryBuilder('user')
      .where('user.id IN (:...ids)', { ids })
      .getMany();
  }

  async getSearchableColumns(): Promise<string[]> {
    return ['username', 'email', 'fullName'];
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<UserEntity> {
    const before = await this.userRepo.findOne({ where: { id: userId } });

    if (
      !before ||
      !before.password ||
      !PasswordHash.comparePassword(currentPassword, before.password)
    ) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashed = PasswordHash.hashPassword(newPassword);
    const updated = await this.update(userId, { password: hashed } as any);

    return updated;
  }

  async findById(id: string): Promise<UserEntity> {
    const entity = await this.userRepo.findOne({ where: { id } as any });

    if (!entity) {
      throw new NotFoundException(`Entity not found`);
    }

    return entity;
  }

  async findAll(
    query: Partial<PaginationQueryDto> = {},
  ): Promise<{ data: UserEntity[]; total: number }> {
    const { page = 1, limit = 10, sort, filter, search } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.userRepo.createQueryBuilder('e');

    if (filter) {
      applyFiltersToQueryBuilder(queryBuilder, { filter });
    }

    if (search) {
      const searchableColumns = await this.getSearchableColumns();
      if (searchableColumns.length > 0) {
        const searchConditions = searchableColumns
          .map(col => `e.${col} ILIKE :search`)
          .join(' OR ');
        queryBuilder.andWhere(`(${searchConditions})`, { search: `%${search}%` });
      }
    }

    if (sort) {
      Object.entries(sort).forEach(([key, value]) => {
        queryBuilder.addOrderBy(`e.${key}`, value as 'ASC' | 'DESC');
      });
    }

    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total };
  }
}
