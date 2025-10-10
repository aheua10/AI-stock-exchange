import { z } from 'zod';

export const StripeWebhookEventDto = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({
    object: z.record(z.any()),
  }),
  created: z.number(),
});

export const EntitlementDto = z.object({
  id: z.string(),
  userId: z.string(),
  plan: z.enum(['free', 'pro', 'enterprise']),
  active: z.boolean(),
  updatedAt: z.date(),
});

export type StripeWebhookEventDto = z.infer<typeof StripeWebhookEventDto>;
export type EntitlementDto = z.infer<typeof EntitlementDto>;
