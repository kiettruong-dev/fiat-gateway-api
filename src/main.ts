import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { isNotLocal } from './utils/helpers';
import { Logger } from 'nestjs-pino';
import * as expressBasicAuth from 'express-basic-auth';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { AllExceptionsFilter } from './common/exceptions/all-exceptions-filter.exceptions';
import { ValidationPipe } from '@nestjs/common';
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  app.set('trust proxy', 1);

  // Validation Pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  // Config
  const configService = app.get(ConfigService);

  // Logger
  const logger = app.get(Logger);
  app.useLogger(logger);

  // Interceptors
  app.useGlobalInterceptors(
    app.get(LoggingInterceptor),
    new ResponseInterceptor(),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global prefix for all routes (optional)
  app.setGlobalPrefix('v1', {
    exclude: ['/', '/health'],
  });
  // Swagger configuration for private API
  const SWAGGER_USER = configService.get('swagger.user');
  const SWAGGER_PASSWORD = configService.get('swagger.password');
  const SWAGGER_PATH_PUBLIC = configService.get('swagger.pathPublic');
  if (isNotLocal) {
    app.use(
      [SWAGGER_PATH_PUBLIC],
      expressBasicAuth({
        challenge: true,
        users: {
          [SWAGGER_USER]: SWAGGER_PASSWORD,
        },
      }),
    );
  }

  // Swagger configuration for public API
  const config = new DocumentBuilder()
    .setTitle('Fiat Gateway API')
    .setDescription('Fiat Gateway API documentation')
    .setVersion('v1')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(SWAGGER_PATH_PUBLIC, app, document, {
    customSiteTitle: 'Fiat Gateway API',
    explorer: true,
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = configService.get('port');
  await app.listen(port, '0.0.0.0');

  logger.log(
    `Swagger documentation: ${await app.getUrl()}${SWAGGER_PATH_PUBLIC}`,
  );
  logger.log(`Application is running on: ${await app.getUrl()}`);
  logger.log(`Mode: ${process.env.NODE_ENV || 'development'}`);
}
bootstrap().catch((err) => console.error(err));
