import { applyDecorators } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';

import { PaginationQueryDto } from '../utils/dto/pagination-query.dto';

export function ApiPaginationQueries() {
  return applyDecorators(
    ApiQuery({
      name: 'page',
      type: PaginationQueryDto['page'],
      required: false,
      default: 1,
      description: 'Page number',
    }),
    ApiQuery({
      name: 'limit',
      type: PaginationQueryDto['limit'],
      required: false,
      default: 10,
      description: 'Items per page',
    }),
    ApiQuery({
      name: 'sort',
      type: PaginationQueryDto['sort'],
      required: false,
      description: 'Sort json',
      example: '{ "createdAt": "DESC" }',
    }),
    ApiQuery({
      name: 'filter',
      type: PaginationQueryDto['filter'],
      required: false,
      description: 'Filter json',
      example: '{ "username": "john_doe" }',
    }),
    ApiQuery({
      name: 'search',
      type: PaginationQueryDto['search'],
      required: false,
      description: 'Full text search',
      example: 'john_doe',
    }),
  );
}
