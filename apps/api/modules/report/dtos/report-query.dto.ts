import { Expose } from 'class-transformer';
import { IsDateString, IsEnum, IsOptional } from 'class-validator';

export enum TimeRange {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

export class ReportQueryDto {
  @IsDateString()
  @Expose()
  startDate: string;

  @IsDateString()
  @Expose()
  endDate: string;

  @IsEnum(TimeRange)
  @IsOptional()
  @Expose()
  timeRange?: TimeRange;
}
