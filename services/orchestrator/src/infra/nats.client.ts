import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Logger } from '@ai-stock-exchange/utils';

@Injectable()
export class NatsClient implements OnModuleInit, OnModuleDestroy {
  private client: ClientProxy;
  private readonly logger = new Logger('NatsClient');

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    const natsUrl = this.configService.get<string>('NATS_URL', 'nats://localhost:4222');
    const natsUser = this.configService.get<string>('NATS_USER');
    const natsPass = this.configService.get<string>('NATS_PASS');

    this.client = ClientProxyFactory.create({
      transport: Transport.NATS,
      options: {
        servers: [natsUrl],
        ...(natsUser && natsPass && { user: natsUser, pass: natsPass }),
      },
    });

    try {
      await this.client.connect();
      this.logger.log('Connected to NATS');
    } catch (error) {
      this.logger.error('Failed to connect to NATS', error);
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.close();
      this.logger.log('Disconnected from NATS');
    }
  }

  getClient(): ClientProxy {
    return this.client;
  }

  async send<T = any, R = any>(pattern: string, data: T): Promise<R> {
    return this.client.send(pattern, data).toPromise();
  }

  async emit<T = any>(pattern: string, data: T): Promise<void> {
    return this.client.emit(pattern, data).toPromise();
  }
}
