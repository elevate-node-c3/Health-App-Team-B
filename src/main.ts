import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

const config = new DocumentBuilder()
    .setTitle('Healthy App API')
    .setDescription('Healthy App API documentation')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config); //can add options of createDocument here if needed

  SwaggerModule.setup('api', app, document);  
  
  app.use(cookieParser());


  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );


  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();