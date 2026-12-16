import { z } from 'zod';

const email = z.email().trim().toLowerCase();

export const registerSchema = z.object({
  email,
  password: z.string().min(8, 'Password minimal 8 karakter').max(72),
  name: z.string().trim().min(1).max(100).optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
