import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import express from 'express';
import { Logger } from 'nestjs-pino';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { AppModule } from './app.module';
import { getAllowedOrigins } from './config/allowed-origins';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  app.useLogger(app.get(Logger));
  app.enableCors({
    origin: getAllowedOrigins(),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    // Without this, browsers cache a preflight for ~5s, so nearly every call
    // with a token costs an extra OPTIONS request. Chrome caps it at 2 hours.
    maxAge: 24 * 60 * 60,
  });

  // JSON lists (decks with cards, catalogue) shrink a lot; tiny bodies are
  // left alone (compression's 1kb default threshold).
  app.use(compression());

  app.use('/api/clerk-webhook', express.raw({ type: 'application/json' }));
  // Default JSON limit is 100kb, too small for bulk card import (100 cards
  // with examples). Registered after the webhook's raw parser so that route
  // still gets the raw body for signature verification.
  app.useBodyParser('json', { limit: '2mb' });

  const config = new DocumentBuilder()
    .setTitle('Hongbao API')
    .setDescription('API documentation')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
        name: 'Authorization',
        description: 'Enter JWT token',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, cleanupOpenApiDoc(document), {
    swaggerOptions: {
      filter: true,
      docExpansion: 'none',
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
