import { plainToInstance } from 'class-transformer';

import {
  ApiPaginationQueries,
  ApiResponse as ApiResponseCommon,
  ApiResponseDto,
  PaginatedApiResponseDto,
  PasswordHash,
  ResponseBuilder,
  TokenRole,
  TokenRoles,
} from '@app/common';
import { PaginationQueryDto } from '@app/common/utils/dto/pagination-query.dto';
import { JwtAuthGuard, TokenRoleGuard } from '@app/module/auth/guards';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { CreateUserDto, UpdateUserDto, UserDto, UserMetricsDto } from '../dtos';
import { UserEntity } from '../entities/user.entity';
import { UserService } from '../services/user.service';

@ApiTags('User')
@UseGuards(JwtAuthGuard, TokenRoleGuard)
@TokenRoles(TokenRole.ADMIN)
@Controller({
  path: 'api/user',
  version: '1',
})
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('metrics')
  @ApiOperation({ summary: 'Get user metrics (total and count by status)' })
  @ApiOkResponse({ type: ApiResponseCommon<UserMetricsDto> })
  @ApiBearerAuth()
  async metrics() {
    const metrics = await this.userService.getMetrics();
    return ResponseBuilder.createResponse<UserMetricsDto>({
      data: {
        total: metrics.total,
        byStatus: metrics.byStatus,
      },
    });
  }

  @Get(':id')
  @ApiOperation({ summary: `Get user by id` })
  @ApiOkResponse({
    type: ApiResponseDto(UserDto),
    description: `Return user by id.`,
  })
  @ApiBearerAuth()
  async findById(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.userService.findById(id);
    return ResponseBuilder.createResponse({
      data: plainToInstance(UserDto, data, {
        excludeExtraneousValues: true,
      }),
    });
  }

  @Get()
  @ApiOperation({ summary: `Get all users` })
  @ApiOkResponse({
    type: PaginatedApiResponseDto(UserDto),
    description: `Return all users`,
  })
  @ApiPaginationQueries()
  @ApiBearerAuth()
  async findAll(
    @Query()
    query: PaginationQueryDto,
  ) {
    const { data, total } = await this.userService.findAll(query);
    return ResponseBuilder.createPaginatedResponse({
      data: plainToInstance(UserDto, data, {
        excludeExtraneousValues: true,
      }),
      currentPage: query.page,
      itemsPerPage: query.limit,
      totalItems: total,
    });
  }

  @Post()
  @ApiOperation({ summary: `Create a new user` })
  @ApiOkResponse({
    type: ApiResponseDto(UserDto),
    description: `The user has been successfully created.`,
  })
  @ApiBody({ type: CreateUserDto })
  @ApiBearerAuth()
  async create(@Body() body: CreateUserDto) {
    const data = await this.userService.create(
      UserEntity.create({
        ...body,
        password: PasswordHash.hashPassword(body.password),
        emailVerified: true,
      }),
    );
    return ResponseBuilder.createResponse({
      data: plainToInstance(UserDto, data, {
        excludeExtraneousValues: true,
      }),
    });
  }

  @Put(':id')
  @ApiOperation({ summary: `Update user by id` })
  @ApiOkResponse({
    type: UserDto,
    description: `The user has been successfully updated.`,
  })
  @ApiBody({ type: UpdateUserDto })
  @ApiBearerAuth()
  async update(@Param('id', new ParseUUIDPipe()) id: string, @Body() body: UpdateUserDto) {
    // Save updated entity
    const result = await this.userService.update(id, plainToInstance(UserEntity, body));

    return ResponseBuilder.createResponse({
      data: plainToInstance(UserDto, result, {
        excludeExtraneousValues: true,
      }),
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: `Delete user by id` })
  @ApiResponse({
    status: 200,
    description: `The user has been successfully deleted.`,
  })
  @ApiBearerAuth()
  async delete(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.userService.delete(id);
    return ResponseBuilder.createResponse({ data });
  }
}
