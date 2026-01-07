import {
  Controller,
  Get,
  Query,
  Param,
} from '@nestjs/common';
import { GuestMenuService } from '../services/guest-menu.service';
import { QueryGuestMenuDto } from '../dtos/query-guest-menu.dto';

@Controller('api/menu')
export class GuestMenuController {
  constructor(private readonly guestMenuService: GuestMenuService) {}

  @Get('featured')
  async getFeaturedItems(@Query('limit') limit?: string) {
    const items = await this.guestMenuService.getFeaturedItems(limit ? parseInt(limit, 10) : 5);
    return {
      statusCode: 200,
      data: items,
      message: 'Success',
    };
  }

  @Get(':id')
  async getGuestMenuItem(@Param('id') id: string) {
    const item = await this.guestMenuService.getGuestMenuItem(id);
    return {
      statusCode: 200,
      data: item,
      message: 'Success',
    };
  }

  @Get()
  async getGuestMenu(@Query() query: QueryGuestMenuDto) {
    const result = await this.guestMenuService.getGuestMenu(query);
    return {
      statusCode: 200,
      data: result,
      message: 'Success',
    };
  }
}
