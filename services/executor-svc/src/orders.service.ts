import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { BrokerAdapter } from './broker/broker.adapter';
import { PlaceOrderDto, OrderResponseDto, OrderPlacedEventDto, OrderRejectedEventDto } from '@ai-stock-exchange/contracts';
import { Logger } from '@ai-stock-exchange/utils';
import { BROKER_ADAPTER_TOKEN } from './app.module';

@Injectable()
export class OrdersService {
  private natsClient: ClientProxy;
  private readonly logger = new Logger('OrdersService');

  constructor(
    @Inject(BROKER_ADAPTER_TOKEN) private brokerAdapter: BrokerAdapter,
    private configService: ConfigService,
  ) {
    const natsUrl = this.configService.get<string>('NATS_URL', 'nats://localhost:4222');
    this.natsClient = ClientProxyFactory.create({
      transport: Transport.NATS,
      options: { servers: [natsUrl] },
    });
    this.natsClient.connect();
  }

  async placeOrder(data: PlaceOrderDto & { userId: string; idempotencyKey?: string }): Promise<OrderResponseDto> {
    try {
      // Risk checks
      await this.checkRiskLimits(data);

      // Place order with broker
      const result = await this.brokerAdapter.placeOrder({
        ...data,
        idempotencyKey: data.idempotencyKey || `order-${Date.now()}`,
      });

      // Emit placed event
      await this.natsClient.emit<OrderPlacedEventDto>('order.events.placed', {
        orderId: result.orderId,
        userId: data.userId,
        symbol: data.symbol,
        side: data.side,
        qty: data.qty,
        type: data.type,
        timestamp: new Date(),
      });

      return {
        orderId: result.orderId,
        status: 'placed',
        symbol: data.symbol,
        side: data.side,
        qty: data.qty,
      };
    } catch (error) {
      this.logger.error('Order placement failed', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Order rejected';
      
      // Emit rejected event
      const orderId = `rejected-${Date.now()}`;
      await this.natsClient.emit<OrderRejectedEventDto>('order.events.rejected', {
        orderId,
        userId: data.userId,
        symbol: data.symbol,
        reason: errorMessage,
        timestamp: new Date(),
      });

      return {
        orderId,
        status: 'rejected',
        symbol: data.symbol,
        side: data.side,
        qty: data.qty,
        message: errorMessage,
      };
    }
  }

  private async checkRiskLimits(data: PlaceOrderDto): Promise<void> {
    // TODO: Implement risk checks (max order size, max daily loss, etc.)
    // For now, just a placeholder
    if (data.qty <= 0) {
      throw new Error('Invalid quantity');
    }
  }
}

