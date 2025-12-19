import { HttpExceptionFilter } from '@app/common/filters';
import { HttpLoggingInterceptor, HttpResponseInterceptor } from '@app/common/interceptors';
import { validationPipe } from '@app/common/pipes';
import { ClassSerializerInterceptor, INestApplication, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { MicroserviceOptions } from '@nestjs/microservices';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { getConfig } from '../config';

export interface SetupBootstrapOptions {
  swaggerTitle?: string;
  swaggerDescription?: string;
  swaggerVersion?: string;
  swaggerPath?: string;
  listenPort?: number;
  listenHost?: string;
  logLevel?: 'log' | 'error' | 'warn' | 'debug' | 'verbose';
}

export async function setupBootstrap(
  app: INestApplication<any>,
  options: SetupBootstrapOptions = {},
) {
  const logger = new Logger('Bootstrap');
  app.enableShutdownHooks();
  app.enableCors();

  const timeZone = getConfig('core.defaultTimeZone') || 'Asia/Bangkok';

  process.env.TZ = timeZone;

  const d = new Date().toTimeString();

  logger.verbose(`Current UTC Timezone: ${timeZone}: ${d}`);

  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
    new HttpResponseInterceptor(),
    HttpLoggingInterceptor({ logLevel: options.logLevel ?? 'debug' }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  app.useGlobalPipes(validationPipe);

  const documentConfig = new DocumentBuilder()
    .setTitle(options.swaggerTitle ?? 'API')
    .setDescription(options.swaggerDescription ?? 'API docs')
    .setVersion(options.swaggerVersion ?? '1.0')
    .addBearerAuth()
    .addGlobalParameters({
      name: 'x-visitor-id',
      in: 'header',
      schema: {
        type: 'string',
        example: 'swagger-document-visitor-id',
      },
    })
    .build();

  const appName = getConfig('appName');
  const swaggerPath = options.swaggerPath ?? `/api/${appName}/docs`;
  const swaggerFactory = () => SwaggerModule.createDocument(app, documentConfig);
  SwaggerModule.setup(swaggerPath, app, swaggerFactory);

  // Init to microservices
  const initServices = getConfig('core.gateway.initServices', []);
  for (const serviceId of initServices) {
    const serviceOptions = getConfig<MicroserviceOptions>(`core.gateway.services.${serviceId}`);
    app.connectMicroservice<MicroserviceOptions>(serviceOptions);
  }

  const port = options.listenPort ?? getConfig<number>('port');
  const host = options.listenHost ?? getConfig<string>('host', '0.0.0.0');

  await Promise.all([app.startAllMicroservices(), app.listen(port, host)]).then(async () => {
    const url = await app.getUrl();
    console.log(
      [
        `=====================`,
        `Application is running on: ${url}`,
        `Api document on: ${url}${swaggerPath}`,
        `=====================`,
      ].join('\n'),
    );
  });
}
