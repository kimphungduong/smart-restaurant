import { Injectable } from '@nestjs/common';

import { EMAIL_TEMPLATES } from '../constants';
import { BaseEmailStrategy } from './base-email.strategy';

export interface PasswordResetEmailData {
  email: string;
  resetToken: string;
  resetUrl?: string;
  [key: string]: any;
}

@Injectable()
export class PasswordResetEmailStrategy extends BaseEmailStrategy<PasswordResetEmailData> {
  getTemplateName(): string {
    return EMAIL_TEMPLATES.PASSWORD_RESET;
  }
  getTemplate() {
    return {
      htmlPath: 'auth/password-reset.html.hbs',
      textPath: 'auth/password-reset.text.hbs',
    };
  }
  getSubject(_data: PasswordResetEmailData): string {
    return 'Reset Your Password - Smart Restaurant';
  }

  prepareData(data: PasswordResetEmailData): Record<string, any> {
    return {
      email: data.email,
      resetToken: data.resetToken,
      resetUrl:
        data.resetUrl || `${process.env.FRONTEND_URL}/reset-password?token=${data.resetToken}`,
      ...data,
    };
  }
}
