import { getConfig, setupBootstrap } from '@app/common';
import { NestFactory } from '@nestjs/core';
import * as express from 'express';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false, // Disable default body parser
  });

  // Increase body size limit to support base64 image uploads
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  app.enableCors({
    origin: getConfig('allowOriginUrl'),
    methods: '*',
    credentials: true,
  });

  await setupBootstrap(app);
}
bootstrap();
