import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { GuestMenuService } from '../services/guest-menu.service';
import { QueryGuestMenuDto } from '../dtos/query-guest-menu.dto';

@Controller('api/menu')
export class GuestMenuController {
  constructor(private readonly guestMenuService: GuestMenuService) {}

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
