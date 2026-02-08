import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { loadEnv } from '@ai-stock-exchange/utils';
import { Logger } from '@ai-stock-exchange/utils';

async function bootstrap() {
  const env = loadEnv();
  const logger = new Logger('ExecutorService');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.NATS,
    options: {
      servers: [env.NATS_URL || 'nats://localhost:4222'],
      ...(env.NATS_USER && env.NATS_PASS && { user: env.NATS_USER, pass: env.NATS_PASS }),
    },
  });

  await app.listen();
  logger.log('Executor Service is listening on NATS');
}

bootstrap().catch((error) => {
  console.error('Failed to start Executor Service:', error);
  process.exit(1);
});

