import { PickType } from '@nestjs/swagger';

import { UserDto } from './user.dto';

export class PublicUserDto extends PickType(UserDto, [
  'id',
  'username',
  'email',
  'fullName',
  'role',
  'status',
] as const) {}
