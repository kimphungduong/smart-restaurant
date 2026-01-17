import { Column, Entity } from 'typeorm';

import { BaseEntity, UserRole, UserStatus } from '@app/common';

export interface UserPreferences {
  dietary?: string;
  allergies?: string[];
  spicyLevel?: number;
  notes?: string;
}

@Entity({
  name: 'users',
})
export class UserEntity extends BaseEntity {
  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  fullName: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ type: 'text', nullable: true })
  avatar?: string;

  @Column({ nullable: true })
  password: string;

  @Column({ default: UserRole.BASIC, enum: UserRole, type: 'enum' })
  role: UserRole;

  @Column({ default: UserStatus.ACTIVE, enum: UserStatus, type: 'enum' })
  status: UserStatus;

  @Column({ type: 'json', nullable: true })
  preferences?: UserPreferences;

  @Column({ default: false })
  emailVerified: boolean;

  @Column({ nullable: true, length: 6 })
  emailVerificationOtp?: string;

  @Column({ nullable: true })
  emailVerificationOtpExpiresAt?: Date;

  @Column({ nullable: true, length: 6 })
  passwordResetOtp?: string;

  @Column({ nullable: true })
  passwordResetOtpExpiresAt?: Date;
}
