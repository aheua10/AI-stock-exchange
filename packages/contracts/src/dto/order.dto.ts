import { z } from 'zod';

export const PlaceOrderDto = z.object({
  symbol: z.string().min(1),
  side: z.enum(['buy', 'sell']),
  type: z.enum(['market', 'limit', 'stop', 'stop_limit']),
  qty: z.number().positive(),
  limitPrice: z.number().positive().optional(),
  stopPrice: z.number().positive().optional(),
  timeInForce: z.enum(['day', 'gtc', 'opg', 'cls']).default('day'),
  userId: z.string().optional(), // Added by orchestrator
  idempotencyKey: z.string().optional(),
});

export type PlaceOrderDto = z.infer<typeof PlaceOrderDto>;

export const OrderResponseDto = z.object({
  orderId: z.string(),
  status: z.enum(['placed', 'rejected', 'filled', 'canceled']),
  symbol: z.string(),
  side: z.enum(['buy', 'sell']),
  qty: z.number(),
  filledQty: z.number().optional(),
  price: z.number().optional(),
  message: z.string().optional(),
});

export type OrderResponseDto = z.infer<typeof OrderResponseDto>;

