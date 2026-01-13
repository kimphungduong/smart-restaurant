import { plainToInstance } from 'class-transformer';

import { ApiResponseDto, ResponseBuilder } from '@app/common';
import { UserSession } from '@app/common/decorators';
import type { TokenPayload } from '@app/common/interfaces';
import { JwtAuthGuard } from '@app/module/auth/guards';
import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { UpdateUserSettingsDto, UserSettingsResponseDto } from '../dtos';
import { UserSettingsService } from '../services';

@ApiTags('User Settings')
@Controller({ path: 'api/user-settings', version: '1' })
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UserSettingsController {
  constructor(private readonly userSettingsService: UserSettingsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get User Settings',
    description: 'Get current user settings including notification preferences',
  })
  @ApiResponse({
    status: 200,
    description: 'User settings retrieved successfully',
    type: ApiResponseDto(UserSettingsResponseDto),
  })
  async getSettings(@UserSession() userSession: TokenPayload) {
    const settings = await this.userSettingsService.getUserSettings(userSession.sub);

    return ResponseBuilder.createResponse({
      data: plainToInstance(UserSettingsResponseDto, settings, { excludeExtraneousValues: true }),
    });
  }

  @Put()
  @ApiOperation({
    summary: 'Update User Settings',
    description: 'Update user settings (currently supports notification settings)',
  })
  @ApiBody({ type: UpdateUserSettingsDto })
  @ApiResponse({
    status: 200,
    description: 'User settings updated successfully',
    type: ApiResponseDto(UserSettingsResponseDto),
  })
  async updateSettings(
    @UserSession() userSession: TokenPayload,
    @Body() updateDto: UpdateUserSettingsDto,
  ) {
    const settings = await this.userSettingsService.updateUserSettings(userSession.sub, updateDto);

    return ResponseBuilder.createResponse({
      data: plainToInstance(UserSettingsResponseDto, settings, { excludeExtraneousValues: true }),
    });
  }
}
