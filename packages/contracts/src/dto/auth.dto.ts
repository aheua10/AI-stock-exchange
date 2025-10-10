import { z } from 'zod';

export const LoginDto = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const JwtPayloadDto = z.object({
  sub: z.string(), // user ID
  email: z.string().email(),
  role: z.enum(['admin', 'trader', 'viewer']),
  iat: z.number(),
  exp: z.number(),
  aud: z.string(),
  iss: z.string(),
});

export type LoginDto = z.infer<typeof LoginDto>;
export type JwtPayloadDto = z.infer<typeof JwtPayloadDto>;
