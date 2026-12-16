import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { app } from '../src/app.js';

export const api = () => request(app);

/** Register user baru dengan email unik, return token-nya. */
export async function registerUser(name = 'Tester') {
  const email = `user-${randomUUID()}@test.dev`;
  const res = await api().post('/api/v1/auth/register').send({ email, password: 'password123', name });
  if (res.status !== 201) throw new Error(`Register gagal: ${JSON.stringify(res.body)}`);
  return { email, token: res.body.token as string, userId: res.body.user.id as string };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
