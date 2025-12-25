import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuItemPhotoEntity } from '../entities/menu-item-photo.entity';
import { MenuItemEntity } from '../entities/menu-item.entity';
import { CreatePhotoDto } from '../dtos/create-photo.dto';

@Injectable()
export class PhotoService {
  constructor(
    @InjectRepository(MenuItemPhotoEntity)
    private readonly photoRepo: Repository<MenuItemPhotoEntity>,
    @InjectRepository(MenuItemEntity)
    private readonly itemRepo: Repository<MenuItemEntity>,
  ) {}

  async findByMenuItem(menuItemId: string): Promise<MenuItemPhotoEntity[]> {
    return this.photoRepo.find({
      where: { menuItemId },
      order: { displayOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  async addPhoto(menuItemId: string, dto: CreatePhotoDto): Promise<MenuItemPhotoEntity> {
    // Verify menu item exists
    const item = await this.itemRepo.findOne({
      where: { id: menuItemId, isDeleted: false },
    });

    if (!item) {
      throw new NotFoundException(`Menu item with ID ${menuItemId} not found`);
    }

    // If this is set as primary, unset all other primary photos
    if (dto.isPrimary) {
      await this.photoRepo.update(
        { menuItemId },
        { isPrimary: false },
      );
    }

    // Get next display order
    const maxOrder = await this.photoRepo
      .createQueryBuilder('photo')
      .select('MAX(photo.displayOrder)', 'max')
      .where('photo.menuItemId = :menuItemId', { menuItemId })
      .getRawOne();

    const photo = this.photoRepo.create({
      menuItemId,
      url: dto.url,
      isPrimary: dto.isPrimary ?? false,
      displayOrder: dto.displayOrder ?? ((maxOrder?.max ?? -1) + 1),
    });

    const savedPhoto = await this.photoRepo.save(photo);

    // If no primary photo exists, make the first one primary
    const photos = await this.findByMenuItem(menuItemId);
    if (photos.length === 1 || !photos.some(p => p.isPrimary)) {
      await this.photoRepo.update(savedPhoto.id, { isPrimary: true });
      savedPhoto.isPrimary = true;
    }

    return savedPhoto;
  }

  async removePhoto(photoId: string): Promise<void> {
    const photo = await this.photoRepo.findOne({ where: { id: photoId } });

    if (!photo) {
      throw new NotFoundException(`Photo with ID ${photoId} not found`);
    }

    const wasPrimary = photo.isPrimary;
    const menuItemId = photo.menuItemId;

    await this.photoRepo.remove(photo);

    // If removed photo was primary, set next one as primary
    if (wasPrimary) {
      const remainingPhotos = await this.findByMenuItem(menuItemId);
      if (remainingPhotos.length > 0) {
        await this.photoRepo.update(remainingPhotos[0].id, { isPrimary: true });
      }
    }
  }

  async setPrimary(menuItemId: string, photoId: string): Promise<MenuItemPhotoEntity> {
    const photo = await this.photoRepo.findOne({
      where: { id: photoId, menuItemId },
    });

    if (!photo) {
      throw new NotFoundException(`Photo with ID ${photoId} not found for this menu item`);
    }

    // Unset all other primaries
    await this.photoRepo.update(
      { menuItemId },
      { isPrimary: false },
    );

    // Set this one as primary
    await this.photoRepo.update(photoId, { isPrimary: true });
    photo.isPrimary = true;

    return photo;
  }
}
