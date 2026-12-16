import { describe, expect, it } from 'vitest';
import pkg from '../package.json' with { type: 'json' };
import { api } from './helpers.js';

describe('health & versioning', () => {
  it('GET /api/health → env + version', async () => {
    const res = await api().get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', env: 'test', version: pkg.version });
  });

  it('route tanpa versi → 404', async () => {
    expect((await api().get('/api/todos')).status).toBe(404);
  });
});
