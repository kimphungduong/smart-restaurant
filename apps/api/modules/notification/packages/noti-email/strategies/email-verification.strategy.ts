import { Injectable } from '@nestjs/common';

import { EMAIL_TEMPLATES } from '../constants';
import { BaseEmailStrategy } from './base-email.strategy';

export interface EmailVerificationData {
  email: string;
  verificationToken: string;
  verificationUrl?: string;
  [key: string]: any;
}

@Injectable()
export class EmailVerificationStrategy extends BaseEmailStrategy<EmailVerificationData> {
  getTemplateName(): string {
    return EMAIL_TEMPLATES.EMAIL_VERIFICATION;
  }
  getTemplate() {
    return {
      htmlPath: 'auth/email-verification.html.hbs',
      textPath: 'auth/email-verification.text.hbs',
    };
  }
  getSubject(_data: EmailVerificationData): string {
    return 'Verify Your Email - Smart Restaurant';
  }

  prepareData(data: EmailVerificationData): Record<string, any> {
    return {
      email: data.email,
      verificationToken: data.verificationToken,
      verificationUrl:
        data.verificationUrl ||
        `${process.env.FRONTEND_URL}/verify-email?token=${data.verificationToken}`,
      ...data,
    };
  }
}
