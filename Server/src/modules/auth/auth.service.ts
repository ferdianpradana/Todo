import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { signToken } from '../../utils/jwt.js';
import { comparePassword, hashPassword } from '../../utils/password.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';

/** Field user yang aman dikirim ke client (tanpa passwordHash). */
const publicUser = { id: true, email: true, name: true, createdAt: true, updatedAt: true } as const;

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError(409, 'Email already registered');

  const user = await prisma.user.create({
    data: { email: input.email, name: input.name, passwordHash: await hashPassword(input.password) },
    select: publicUser,
  });
  return { user, token: signToken(user.id) };
}

export async function login(input: LoginInput) {
  const found = await prisma.user.findUnique({ where: { email: input.email } });
  if (!found || !(await comparePassword(input.password, found.passwordHash))) {
    throw AppError.unauthorized('Invalid email or password');
  }
  const { passwordHash: _omit, ...user } = found;
  return { user, token: signToken(user.id) };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUser });
  if (!user) throw AppError.unauthorized('User no longer exists');
  return user;
}
