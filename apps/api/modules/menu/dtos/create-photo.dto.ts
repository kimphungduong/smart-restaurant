import { IsString, IsOptional, IsBoolean, IsInt, Min } from 'class-validator';
import { Expose } from 'class-transformer';

export class CreatePhotoDto {
  @Expose()
  @IsString()
  url: string;

  @Expose()
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;
}
