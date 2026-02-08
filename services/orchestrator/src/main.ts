import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './swagger';
import { loadEnv } from '@ai-stock-exchange/utils';
import { generateJwtKeys } from './modules/auth/keys/generate-keys';
import { existsSync } from 'fs';
import { join } from 'path';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  // Load environment variables
  const env = loadEnv();

  // Generate JWT keys if they don't exist
  const keysDir = join(__dirname, '..', 'keys');
  if (!existsSync(keysDir)) {
    console.log('🔑 Generating JWT keys...');
    generateJwtKeys();
  }

  const app = await NestFactory.create(AppModule);

  // Attach cookie parser so JWT can be read from secure cookies
  app.use(cookieParser());

  // Note: Validation is handled by ZodValidationPipe on individual endpoints

  // Enable CORS
  app.enableCors({
    origin: process.env.NODE_ENV === 'production' ? false : true,
    credentials: true,
  });

  // Setup Swagger documentation
  setupSwagger(app);

  const port = env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Orchestrator service running on http://localhost:${port}`);
  console.log(`📚 API Documentation available at http://localhost:${port}/docs`);
  console.log(`🏥 Health check available at http://localhost:${port}/healthz`);
}

bootstrap().catch((error) => {
  console.error('❌ Failed to start application:', error);
  process.exit(1);
});
