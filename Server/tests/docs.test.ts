import { describe, expect, it } from 'vitest';
import { api } from './helpers.js';

describe('swagger docs', () => {
  it('GET /api/docs.json → OpenAPI spec lengkap', async () => {
    const res = await api().get('/api/docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.1.0');
    expect(Object.keys(res.body.paths)).toEqual(
      expect.arrayContaining(['/auth/register', '/projects/{id}', '/todos', '/todos/{id}/toggle']),
    );
    // body request diambil dari zod: title wajib
    const todoBody = res.body.paths['/todos'].post.requestBody.content['application/json'].schema;
    expect(todoBody.required).toContain('title');
    expect(todoBody.properties.dueDate.anyOf[0]).toMatchObject({ type: 'string', format: 'date-time' });
  });

  it('GET /api/docs/ → halaman Swagger UI', async () => {
    const res = await api().get('/api/docs/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('swagger-ui');
  });
});
