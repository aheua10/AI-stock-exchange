import { z } from 'zod';

export const QuoteRequestDto = z.object({
  symbol: z.string().min(1),
});

export type QuoteRequestDto = z.infer<typeof QuoteRequestDto>;

export const QuoteResponseDto = z.object({
  symbol: z.string(),
  bid: z.number(),
  ask: z.number(),
  last: z.number(),
  volume: z.number(),
  timestamp: z.date().or(z.string()),
});

export type QuoteResponseDto = z.infer<typeof QuoteResponseDto>;

export const CandlesRequestDto = z.object({
  symbol: z.string().min(1),
  tf: z.string(), // time frame: 1m, 5m, 15m, 1h, 1d, etc.
  start: z.string().or(z.date()).optional(),
  end: z.string().or(z.date()).optional(),
  limit: z.number().int().positive().max(10000).default(500),
});

export type CandlesRequestDto = z.infer<typeof CandlesRequestDto>;

export const CandleDto = z.object({
  timestamp: z.date().or(z.string()),
  open: z.number(),
  high: z.number(),
  low: z.number(),
  close: z.number(),
  volume: z.number(),
});

export type CandleDto = z.infer<typeof CandleDto>;

export const CandlesResponseDto = z.object({
  symbol: z.string(),
  tf: z.string(),
  candles: z.array(CandleDto),
});

export type CandlesResponseDto = z.infer<typeof CandlesResponseDto>;

