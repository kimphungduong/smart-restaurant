import { Expose, Type } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

import { BaseEntityDto, UserRole, UserStatus } from '@app/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserPreferencesDto {
  @ApiPropertyOptional({ example: 'vegetarian', description: 'Dietary preference' })
  @IsOptional()
  @IsString()
  @Expose()
  dietary?: string;

  @ApiPropertyOptional({ example: ['peanuts', 'shellfish'], description: 'Food allergies' })
  @IsOptional()
  @IsString({ each: true })
  @Expose()
  allergies?: string[];

  @ApiPropertyOptional({ example: 3, description: 'Preferred spicy level (1-5)' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  @Expose()
  spicyLevel?: number;

  @ApiPropertyOptional({ example: 'No onions please', description: 'Additional notes' })
  @IsOptional()
  @IsString()
  @Expose()
  notes?: string;
}

export class UserDto extends BaseEntityDto {
  @ApiProperty({ example: 'uuid_value', description: 'The user ID' })
  @IsUUID()
  @Expose()
  id: string;

  @ApiProperty({ example: 'username123', description: 'The username of the user' })
  @IsNotEmpty()
  @IsString()
  @Length(3, 50)
  @Expose()
  username: string;

  @ApiProperty({ example: 'john.doe@example.com', description: 'The email of the user' })
  @IsString()
  @IsEmail()
  @Length(3, 50)
  @Expose()
  email: string;

  @ApiProperty({ example: 'John Doe', description: 'The full name of the user' })
  @IsString()
  @Length(3, 50)
  @Expose()
  fullName: string;

  @ApiPropertyOptional({ example: '0912345678', description: 'Phone number of the user' })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9+\-\s()]*$/, {
    message: 'Phone number can only contain digits, +, -, spaces, and parentheses',
  })
  @Expose()
  phone?: string;

  @Expose()
  @ApiProperty({ example: 'StrongP@ssw0rd!', description: 'The password of the user' })
  @IsString()
  @Length(6, 100)
  password: string;

  @ApiPropertyOptional({
    example: 'https://example.com/avatar.jpg',
    description: 'Avatar URL or base64 data',
  })
  @IsOptional()
  @IsString()
  @Expose()
  avatar?: string;

  @ApiProperty({ enum: UserRole, description: 'The role of the user', default: UserRole.BASIC })
  @IsEnum(UserRole)
  @Expose()
  role: UserRole;

  @ApiProperty({
    enum: UserStatus,
    description: 'The status of the user',
    default: UserStatus.ACTIVE,
  })
  @IsEnum(UserStatus)
  @Expose()
  status: UserStatus;

  @ApiPropertyOptional({ type: UserPreferencesDto, description: 'User preferences' })
  @IsOptional()
  @ValidateNested()
  @Type(() => UserPreferencesDto)
  @Expose()
  preferences?: UserPreferencesDto;
}
