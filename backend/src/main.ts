import type { NextFunction, Request, Response } from 'express';
import { StoredFilesService } from './stored-files/stored-files.service';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true,
  });
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads' });
  // If an uploaded image is not on this machine's disk, serve the copy kept in MongoDB.
  const storedFiles = app.get(StoredFilesService);
  app.use(
    '/uploads/:folder/:filename',
    (req: Request, res: Response, next: NextFunction) => {
      const folder = String(req.params.folder);
      const filename = String(req.params.filename);
      if (!/^[\w-]+$/.test(folder) || !/^[\w.-]+$/.test(filename)) {
        next();
        return;
      }
      storedFiles
        .find(folder, filename)
        .then((file) => {
          if (!file) {
            next();
            return;
          }
          res.setHeader('Content-Type', file.contentType);
          res.setHeader('Cache-Control', 'public, max-age=86400');
          res.send(file.data);
        })
        .catch(next);
    },
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.enableCors({
    origin: config.get<string>('frontendUrl'),
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Travel Planning and Booking Platform API')
    .setDescription(
      'REST API for flights, hotels, payments, itineraries and blog. ' +
        'To test protected endpoints: call POST /api/auth/login first. ' +
        'The JWT is stored in an httpOnly cookie and sent automatically.',
    )
    .setVersion('1.0')
    .addCookieAuth('access_token')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(config.get<number>('port') ?? 3000);
}
void bootstrap();