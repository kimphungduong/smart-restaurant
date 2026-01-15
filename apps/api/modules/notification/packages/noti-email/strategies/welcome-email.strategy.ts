import { Injectable } from '@nestjs/common';

import { EMAIL_TEMPLATES } from '../constants';
import { BaseEmailStrategy } from './base-email.strategy';

export interface WelcomeEmailData {
  name: string;
  email: string;
  [key: string]: any;
}

@Injectable()
export class WelcomeEmailStrategy extends BaseEmailStrategy<WelcomeEmailData> {
  getTemplateName(): string {
    return EMAIL_TEMPLATES.WELCOME;
  }

  getTemplate() {
    return {
      htmlPath: 'welcome/welcome.html.hbs',
      textPath: 'welcome/welcome.text.hbs',
    };
  }

  getSubject(data: WelcomeEmailData): string {
    return `Welcome to Smart Restaurant, ${data.name}!`;
  }

  prepareData(data: WelcomeEmailData): Record<string, any> {
    return {
      name: data.name,
      email: data.email,
      ...data,
    };
  }
}
