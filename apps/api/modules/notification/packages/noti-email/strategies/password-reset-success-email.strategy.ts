import { Injectable } from '@nestjs/common';

import { EMAIL_TEMPLATES } from '../constants';
import { BaseEmailStrategy } from './base-email.strategy';

export interface PasswordResetSuccessEmailData {
  email: string;
  newPassword: string;
  userName?: string;
  [key: string]: any;
}

@Injectable()
export class PasswordResetSuccessEmailStrategy extends BaseEmailStrategy<PasswordResetSuccessEmailData> {
  getTemplateName(): string {
    return EMAIL_TEMPLATES.PASSWORD_RESET_SUCCESS;
  }
  getTemplate() {
    return {
      htmlPath: 'auth/password-reset-success.html.hbs',
      textPath: 'auth/password-reset-success.text.hbs',
    };
  }
  getSubject(_data: PasswordResetSuccessEmailData): string {
    return 'Password Reset Successful - Smart Restaurant';
  }

  prepareData(data: PasswordResetSuccessEmailData): Record<string, any> {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    return {
      email: data.email,
      newPassword: data.newPassword,
      userName: data.userName || 'User',
      loginUrl: `${frontendUrl}/customer/auth/login`,
      ...data,
    };
  }
}
