import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { MenuCategoryEntity } from './entities/menu-category.entity';
import { MenuItemEntity } from './entities/menu-item.entity';
import { MenuItemPhotoEntity } from './entities/menu-item-photo.entity';
import { ModifierGroupEntity } from './entities/modifier-group.entity';
import { ModifierOptionEntity } from './entities/modifier-option.entity';

// Controllers
import { CategoryController } from './controllers/category.controller';
import { MenuItemController } from './controllers/menu-item.controller';
import { PhotoController } from './controllers/photo.controller';
import { ModifierController } from './controllers/modifier.controller';
import { GuestMenuController } from './controllers/guest-menu.controller';

// Services
import { CategoryService } from './services/category.service';
import { MenuItemService } from './services/menu-item.service';
import { PhotoService } from './services/photo.service';
import { ModifierService } from './services/modifier.service';
import { GuestMenuService } from './services/guest-menu.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MenuCategoryEntity,
      MenuItemEntity,
      MenuItemPhotoEntity,
      ModifierGroupEntity,
      ModifierOptionEntity,
    ]),
  ],
  controllers: [
    CategoryController,
    MenuItemController,
    PhotoController,
    ModifierController,
    GuestMenuController,
  ],
  providers: [
    CategoryService,
    MenuItemService,
    PhotoService,
    ModifierService,
    GuestMenuService,
  ],
  exports: [
    CategoryService,
    MenuItemService,
    PhotoService,
    ModifierService,
    GuestMenuService,
  ],
})
export class MenuModule {}

