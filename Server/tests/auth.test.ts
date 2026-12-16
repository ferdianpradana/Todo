import { describe, expect, it } from 'vitest';
import { api, bearer, registerUser } from './helpers.js';

describe('auth', () => {
  it('register → login → me', async () => {
    const { email, token } = await registerUser();

    const login = await api().post('/api/v1/auth/login').send({ email, password: 'password123' });
    expect(login.status).toBe(200);
    expect(login.body.token).toBeTypeOf('string');
    expect(login.body.user.passwordHash).toBeUndefined();

    const me = await api().get('/api/v1/auth/me').set(bearer(token));
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);
    expect(me.body.user.passwordHash).toBeUndefined();
  });

  it('menolak email duplikat (409)', async () => {
    const { email } = await registerUser();
    const res = await api().post('/api/v1/auth/register').send({ email, password: 'password123' });
    expect(res.status).toBe(409);
  });

  it('menolak password salah (401)', async () => {
    const { email } = await registerUser();
    const res = await api().post('/api/v1/auth/login').send({ email, password: 'salah-banget' });
    expect(res.status).toBe(401);
  });

  it('validasi input (400)', async () => {
    const res = await api().post('/api/v1/auth/register').send({ email: 'bukan-email', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d: { path: string }) => d.path)).toEqual(
      expect.arrayContaining(['email', 'password']),
    );
  });

  it('endpoint terproteksi tanpa token (401)', async () => {
    expect((await api().get('/api/v1/projects')).status).toBe(401);
    expect((await api().get('/api/v1/todos').set(bearer('token-palsu'))).status).toBe(401);
  });
});
