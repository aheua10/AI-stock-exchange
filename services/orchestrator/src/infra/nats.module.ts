import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NatsClient } from './nats.client';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [NatsClient],
  exports: [NatsClient],
})
export class NatsModule {}
