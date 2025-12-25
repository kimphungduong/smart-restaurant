import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ModifierService } from '../services/modifier.service';
import { CreateModifierGroupDto, UpdateModifierGroupDto } from '../dtos/modifier-group.dto';
import { CreateModifierOptionDto, UpdateModifierOptionDto } from '../dtos/modifier-option.dto';

@Controller('api/admin/menu')
export class ModifierController {
  constructor(private readonly modifierService: ModifierService) {}

  // ========== Modifier Groups ==========

  @Get('modifier-groups')
  async findAllGroups() {
    const groups = await this.modifierService.findAllGroups();
    return {
      statusCode: 200,
      data: groups,
      message: 'Success',
    };
  }

  @Get('modifier-groups/:id')
  async findGroupById(@Param('id', ParseUUIDPipe) id: string) {
    const group = await this.modifierService.findGroupById(id);
    return {
      statusCode: 200,
      data: group,
      message: 'Success',
    };
  }

  @Post('modifier-groups')
  async createGroup(@Body() dto: CreateModifierGroupDto) {
    const group = await this.modifierService.createGroup(dto);
    return {
      statusCode: 201,
      data: group,
      message: 'Modifier group created successfully',
    };
  }

  @Put('modifier-groups/:id')
  async updateGroup(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateModifierGroupDto,
  ) {
    const group = await this.modifierService.updateGroup(id, dto);
    return {
      statusCode: 200,
      data: group,
      message: 'Modifier group updated successfully',
    };
  }

  @Delete('modifier-groups/:id')
  async deleteGroup(@Param('id', ParseUUIDPipe) id: string) {
    await this.modifierService.deleteGroup(id);
    return {
      statusCode: 200,
      message: 'Modifier group deleted successfully',
    };
  }

  // ========== Modifier Options ==========

  @Get('modifier-groups/:groupId/options')
  async findOptions(@Param('groupId', ParseUUIDPipe) groupId: string) {
    const options = await this.modifierService.findOptionsByGroup(groupId);
    return {
      statusCode: 200,
      data: options,
      message: 'Success',
    };
  }

  @Post('modifier-groups/:groupId/options')
  async createOption(
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Body() dto: CreateModifierOptionDto,
  ) {
    const option = await this.modifierService.createOption(groupId, dto);
    return {
      statusCode: 201,
      data: option,
      message: 'Modifier option created successfully',
    };
  }

  @Put('modifier-options/:optionId')
  async updateOption(
    @Param('optionId', ParseUUIDPipe) optionId: string,
    @Body() dto: UpdateModifierOptionDto,
  ) {
    const option = await this.modifierService.updateOption(optionId, dto);
    return {
      statusCode: 200,
      data: option,
      message: 'Modifier option updated successfully',
    };
  }

  @Delete('modifier-options/:optionId')
  async deleteOption(@Param('optionId', ParseUUIDPipe) optionId: string) {
    await this.modifierService.deleteOption(optionId);
    return {
      statusCode: 200,
      message: 'Modifier option deleted successfully',
    };
  }

  // ========== Attach Groups to Items ==========

  @Get('items/:itemId/modifier-groups')
  async getItemModifiers(@Param('itemId', ParseUUIDPipe) itemId: string) {
    const groups = await this.modifierService.getItemModifiers(itemId);
    return {
      statusCode: 200,
      data: groups,
      message: 'Success',
    };
  }

  @Post('items/:itemId/modifier-groups')
  async attachGroups(
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body('groupIds') groupIds: string[],
  ) {
    const item = await this.modifierService.attachGroupsToItem(itemId, groupIds);
    return {
      statusCode: 200,
      data: item,
      message: 'Modifier groups attached successfully',
    };
  }

  @Delete('items/:itemId/modifier-groups/:groupId')
  async detachGroup(
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Param('groupId', ParseUUIDPipe) groupId: string,
  ) {
    const item = await this.modifierService.detachGroupFromItem(itemId, groupId);
    return {
      statusCode: 200,
      data: item,
      message: 'Modifier group detached successfully',
    };
  }
}
