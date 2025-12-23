import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { PhotoService } from '../services/photo.service';
import { CreatePhotoDto } from '../dtos/create-photo.dto';

@Controller('api/admin/menu/items/:itemId/photos')
export class PhotoController {
  constructor(private readonly photoService: PhotoService) {}

  @Get()
  async findAll(@Param('itemId', ParseUUIDPipe) itemId: string) {
    const photos = await this.photoService.findByMenuItem(itemId);
    return {
      statusCode: 200,
      data: photos,
      message: 'Success',
    };
  }

  @Post()
  async addPhoto(
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: CreatePhotoDto,
  ) {
    const photo = await this.photoService.addPhoto(itemId, dto);
    return {
      statusCode: 201,
      data: photo,
      message: 'Photo added successfully',
    };
  }

  @Delete(':photoId')
  async removePhoto(
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Param('photoId', ParseUUIDPipe) photoId: string,
  ) {
    await this.photoService.removePhoto(photoId);
    return {
      statusCode: 200,
      message: 'Photo removed successfully',
    };
  }

  @Patch(':photoId/primary')
  async setPrimary(
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Param('photoId', ParseUUIDPipe) photoId: string,
  ) {
    const photo = await this.photoService.setPrimary(itemId, photoId);
    return {
      statusCode: 200,
      data: photo,
      message: 'Primary photo set successfully',
    };
  }
}
