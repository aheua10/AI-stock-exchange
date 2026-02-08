import { z } from 'zod';

export const StrategyCreateDto = z.object({
  userId: z.string(),
  name: z.string().min(1),
  code: z.string().min(1), // Strategy code/logic
  params: z.record(z.any()).optional(), // Strategy parameters as JSON
  status: z.enum(['active', 'inactive', 'paused']).default('active'),
});

export type StrategyCreateDto = z.infer<typeof StrategyCreateDto>;

export const StrategyUpdateDto = z.object({
  name: z.string().min(1).optional(),
  code: z.string().min(1).optional(),
  params: z.record(z.any()).optional(),
  status: z.enum(['active', 'inactive', 'paused']).optional(),
});

export type StrategyUpdateDto = z.infer<typeof StrategyUpdateDto>;

export const StrategyDto = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  code: z.string(),
  params: z.record(z.any()).optional(),
  status: z.string(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
});

export type StrategyDto = z.infer<typeof StrategyDto>;

export const RunRequestDto = z.object({
  strategyId: z.string(),
  userId: z.string(),
  params: z.record(z.any()).optional(),
});

export type RunRequestDto = z.infer<typeof RunRequestDto>;

export const BacktestRequestDto = z.object({
  strategyId: z.string(),
  userId: z.string(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()),
  initialCapital: z.number().positive().default(100000),
  params: z.record(z.any()).optional(),
});

export type BacktestRequestDto = z.infer<typeof BacktestRequestDto>;

export const BacktestResponseDto = z.object({
  strategyId: z.string(),
  equityCurve: z.array(z.object({
    date: z.string().or(z.date()),
    equity: z.number(),
  })),
  stats: z.object({
    cagr: z.number(),
    sharpe: z.number(),
    maxDrawdown: z.number(),
    totalReturn: z.number(),
    winRate: z.number().optional(),
  }),
});

export type BacktestResponseDto = z.infer<typeof BacktestResponseDto>;

