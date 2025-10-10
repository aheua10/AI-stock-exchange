import { z } from 'zod';

export const CreateUserDto = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['admin', 'trader', 'viewer']).default('trader'),
});

export const UpdateUserDto = z.object({
  email: z.string().email().optional(),
  role: z.enum(['admin', 'trader', 'viewer']).optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
});

export const UserResponseDto = z.object({
  id: z.string(),
  email: z.string().email(),
  role: z.enum(['admin', 'trader', 'viewer']),
  status: z.enum(['active', 'inactive', 'suspended']),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type CreateUserDto = z.infer<typeof CreateUserDto>;
export type UpdateUserDto = z.infer<typeof UpdateUserDto>;
export type UserResponseDto = z.infer<typeof UserResponseDto>;
