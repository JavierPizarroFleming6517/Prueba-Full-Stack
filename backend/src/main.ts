import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Permite que el front (Vite, puerto 5173) llame a la API.
  app.enableCors({ origin: 'http://localhost:5173' });
  // Valida todos los @Body() que usen una clase DTO.
  // whitelist: borra del body los campos que no estén en el DTO.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
