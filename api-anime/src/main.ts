import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // CORS: permite que la app Expo (otro origen) haga peticiones a esta API.
  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
