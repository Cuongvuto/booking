// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Register ValidationPipe globally
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
  }));

  // Lấy ConfigService để đọc cổng PORT từ file .env
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000); 

  app.enableCors();
  await app.listen(port);
  console.log(`🚀 Server đang chạy tại: http://localhost:${port}`);
}
bootstrap();