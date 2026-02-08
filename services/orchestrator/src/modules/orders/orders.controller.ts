import { Controller, Post, Body, UseGuards, Request, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PaidPlanGuard } from '../../common/guards/paid-plan.guard';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { PlaceOrderDto } from '@ai-stock-exchange/contracts';

@ApiTags('Orders')
@Controller('orders')
@UseGuards(JwtAuthGuard, PaidPlanGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post('market')
  @ApiOperation({ summary: 'Place market order' })
  @ApiResponse({ status: 201, description: 'Order placed successfully' })
  @ApiResponse({ status: 403, description: 'Paid plan required' })
  async market(
    @Body(new ZodValidationPipe(PlaceOrderDto)) body: PlaceOrderDto,
    @Request() req,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.ordersService.placeMarketOrder({
      ...body,
      userId: req.user.sub,
      idempotencyKey,
    });
  }

  @Post('limit')
  @ApiOperation({ summary: 'Place limit order' })
  @ApiResponse({ status: 201, description: 'Order placed successfully' })
  @ApiResponse({ status: 403, description: 'Paid plan required' })
  async limit(
    @Body(new ZodValidationPipe(PlaceOrderDto)) body: PlaceOrderDto,
    @Request() req,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.ordersService.placeLimitOrder({
      ...body,
      userId: req.user.sub,
      idempotencyKey,
    });
  }
}

