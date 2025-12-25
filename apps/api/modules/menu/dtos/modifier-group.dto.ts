import { IsString, IsOptional, IsBoolean, IsInt, IsEnum, Min, Max, MinLength, MaxLength } from 'class-validator';
import { Expose } from 'class-transformer';
import { ModifierSelectionType, ModifierStatus } from '../entities/modifier-group.entity';

export class CreateModifierGroupDto {
  @Expose()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;

  @Expose()
  @IsOptional()
  @IsEnum(ModifierSelectionType)
  selectionType?: ModifierSelectionType;

  @Expose()
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(0)
  minSelections?: number;

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(1)
  maxSelections?: number;

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @Expose()
  @IsOptional()
  @IsEnum(ModifierStatus)
  status?: ModifierStatus;
}

export class UpdateModifierGroupDto {
  @Expose()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name?: string;

  @Expose()
  @IsOptional()
  @IsEnum(ModifierSelectionType)
  selectionType?: ModifierSelectionType;

  @Expose()
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(0)
  minSelections?: number;

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(1)
  maxSelections?: number;

  @Expose()
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @Expose()
  @IsOptional()
  @IsEnum(ModifierStatus)
  status?: ModifierStatus;
}
