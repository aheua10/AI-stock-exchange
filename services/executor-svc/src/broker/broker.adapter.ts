import { PlaceOrderDto } from '@ai-stock-exchange/contracts';

export interface BrokerAdapter {
  placeOrder(input: PlaceOrderDto & { idempotencyKey: string }): Promise<{ orderId: string }>;
  cancelOrder(orderId: string): Promise<void>;
  getOrder(orderId: string): Promise<any>;
}

