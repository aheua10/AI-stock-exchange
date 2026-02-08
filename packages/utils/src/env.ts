import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.string().default('info'),
  PORT: z.string().transform(Number).default('3000'),
  
  // Database
  DATABASE_URL: z.string().optional(),
  PGHOST: z.string().default('localhost'),
  PGPORT: z.string().transform(Number).default('5433'),
  PGUSER: z.string().default('trader'),
  PGPASSWORD: z.string().default('trader'),
  PGDATABASE: z.string().default('trader'),
  
  // Redis
  REDIS_URL: z.string().default('redis://localhost:6379'),
  
  // NATS
  NATS_URL: z.string().default('nats://localhost:4222'),
  NATS_USER: z.string().optional(),
  NATS_PASS: z.string().optional(),
  
  // JWT
  JWT_PUBLIC_KEY_PATH: z.string().default('./keys/jwt.pub'),
  JWT_PRIVATE_KEY_PATH: z.string().default('./keys/jwt.pem'),
  JWT_AUDIENCE: z.string().default('trading-app'),
  JWT_ISSUER: z.string().default('orchestrator'),
  JWT_EXPIRES_IN: z.string().default('12h'),
  
  // Stripe
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PRICE_ID_PRO: z.string().optional(),
  
  // OpenTelemetry
  OTEL_EXPORTER_OTLP_ENDPOINT: z.string().optional(),
  OTEL_SERVICE_NAME: z.string().default('orchestrator'),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(): Env {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    console.error('Invalid environment variables:', error);
    process.exit(1);
  }
}
