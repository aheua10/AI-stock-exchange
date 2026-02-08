import { z } from 'zod';

export const FillEventDto = z.object({
  orderId: z.string(),
  accountId: z.string(),
  symbol: z.string(),
  side: z.enum(['buy', 'sell']),
  qty: z.number().positive(),
  price: z.number().positive(),
  timestamp: z.date().or(z.string()),
  commission: z.number().default(0),
});

export type FillEventDto = z.infer<typeof FillEventDto>;

export const OrderPlacedEventDto = z.object({
  orderId: z.string(),
  userId: z.string(),
  symbol: z.string(),
  side: z.enum(['buy', 'sell']),
  qty: z.number(),
  type: z.string(),
  timestamp: z.date().or(z.string()),
});

export type OrderPlacedEventDto = z.infer<typeof OrderPlacedEventDto>;

export const OrderRejectedEventDto = z.object({
  orderId: z.string(),
  userId: z.string(),
  symbol: z.string(),
  reason: z.string(),
  timestamp: z.date().or(z.string()),
});

export type OrderRejectedEventDto = z.infer<typeof OrderRejectedEventDto>;

export const OrderCanceledEventDto = z.object({
  orderId: z.string(),
  userId: z.string(),
  symbol: z.string(),
  timestamp: z.date().or(z.string()),
});

export type OrderCanceledEventDto = z.infer<typeof OrderCanceledEventDto>;

