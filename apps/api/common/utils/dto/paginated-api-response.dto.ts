import { Type } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

import { ApiResponse } from './api-response.dto';

export class PaginationMeta {
  @ApiProperty({ example: 100 })
  totalItems: number;

  @ApiProperty({ example: 10 })
  itemsPerPage: number;

  @ApiProperty({ example: 1 })
  currentPage: number;

  @ApiProperty({ example: 10 })
  totalPages: number;

  @ApiProperty()
  itemCount: number;
}

export abstract class PaginatedApiResponse<T> extends ApiResponse<T[]> {
  @ApiProperty({ type: PaginationMeta })
  meta: PaginationMeta;

  @ApiProperty({ type: [Object] })
  data: T[];
}

export function PaginatedApiResponseDto<T>(dto: Type<T>) {
  abstract class Host<T> extends PaginatedApiResponse<T> {
    @ApiProperty({ type: [dto] })
    data: T[];
  }

  Object.defineProperty(Host, 'name', {
    writable: false,
    value: `${dto.name}PaginatedApiResponse`,
  });

  return Host;
}
