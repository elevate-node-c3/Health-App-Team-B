import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { StandardSchemaValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      transform: true,
    }),
  );
  
  const config = new DocumentBuilder()
    .setTitle('Health App API')
    .setDescription('Health App API documentation')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config); //can add options of createDocument here if needed

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: { displayRequestDuration: true },
  });

  app.use(cookieParser());
  
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
