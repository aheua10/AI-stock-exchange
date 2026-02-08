import { Injectable } from '@nestjs/common';
import { NatsClient } from '../../infra/nats.client';
import { PlaceOrderDto, OrderResponseDto } from '@ai-stock-exchange/contracts';

@Injectable()
export class OrdersService {
  constructor(private nats: NatsClient) {}

  async placeMarketOrder(data: PlaceOrderDto & { userId: string; idempotencyKey?: string }): Promise<OrderResponseDto> {
    return this.nats.send<PlaceOrderDto & { userId: string; idempotencyKey?: string }, OrderResponseDto>(
      'order.place',
      { ...data, type: 'market' },
    );
  }

  async placeLimitOrder(data: PlaceOrderDto & { userId: string; idempotencyKey?: string }): Promise<OrderResponseDto> {
    if (!data.limitPrice) {
      throw new Error('Limit price is required for limit orders');
    }
    return this.nats.send<PlaceOrderDto & { userId: string; idempotencyKey?: string }, OrderResponseDto>(
      'order.place',
      { ...data, type: 'limit' },
    );
  }
}

