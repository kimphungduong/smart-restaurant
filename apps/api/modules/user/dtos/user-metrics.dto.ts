import { ApiProperty } from '@nestjs/swagger';

export class UserMetricsDto {
  @ApiProperty({ description: 'Total number of users', example: 36 })
  total: number;

  @ApiProperty({
    description: 'Count of users grouped by status',
    example: { active: 30, inactive: 2, suspended: 4, pending: 0 },
  })
  byStatus: Record<string, number>;
}
