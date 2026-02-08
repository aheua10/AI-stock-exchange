import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, EventPattern } from '@nestjs/microservices';
import { OrdersService } from './orders.service';
import { PlaceOrderDto, OrderResponseDto } from '@ai-stock-exchange/contracts';

@Controller()
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @MessagePattern('order.place')
  async placeOrder(@Payload() data: PlaceOrderDto & { userId: string; idempotencyKey?: string }): Promise<OrderResponseDto> {
    return this.ordersService.placeOrder(data);
  }
}

