import { z } from 'zod';
import { env } from '../config/env.js';
import { loginSchema, registerSchema } from '../modules/auth/auth.schema.js';
import { createProjectSchema, updateProjectSchema } from '../modules/projects/projects.schema.js';
import { createTodoSchema, updateTodoSchema } from '../modules/todos/todos.schema.js';

type JsonSchema = Record<string, unknown>;

/** Body request diambil langsung dari zod schema → dokumentasi selalu sama dengan validasi. */
function fromZod(schema: z.ZodType): JsonSchema {
  const json = z.toJSONSchema(schema, {
    io: 'input',
    unrepresentable: 'any',
    override: (ctx) => {
      const def = ctx.zodSchema._zod.def;
      if (def.type === 'date') {
        ctx.jsonSchema.type = 'string';
        ctx.jsonSchema.format = 'date-time';
      }
      if (ctx.jsonSchema.format === 'uuid') delete ctx.jsonSchema.pattern;
    },
  }) as JsonSchema;
  delete json.$schema;
  return json;
}

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: JsonSchema) => ({ content: { 'application/json': { schema } } });
const body = (schema: z.ZodType) => ({ required: true, ...json(fromZod(schema)) });
const ok = (description: string, schema?: JsonSchema) => ({ description, ...(schema ? json(schema) : {}) });

const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } };
const boolQuery = (name: string, description: string) => ({
  name,
  in: 'query',
  required: false,
  description,
  schema: { type: 'string', enum: ['true', 'false'] },
});

const errors = {
  400: { $ref: '#/components/responses/BadRequest' },
  401: { $ref: '#/components/responses/Unauthorized' },
  404: { $ref: '#/components/responses/NotFound' },
};

const timestamps = {
  createdAt: { type: 'string', format: 'date-time' },
  updatedAt: { type: 'string', format: 'date-time' },
};

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'Todo App API',
    version: env.APP_VERSION,
    description:
      'Project & Todo API. Todo tanpa `projectId` = **Inbox**.\n\n' +
      '**Cara coba:** jalankan `POST /auth/register` atau `/auth/login` → copy `token` → ' +
      'klik tombol **Authorize** di kanan atas → paste token-nya.',
  },
  servers: [{ url: '/api/v1', description: `${env.APP_ENV} (v1)` }],
  tags: [{ name: 'Auth' }, { name: 'Projects' }, { name: 'Todos' }],
  security: [{ bearerAuth: [] }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          email: { type: 'string', format: 'email' },
          name: { type: ['string', 'null'] },
          ...timestamps,
        },
      },
      AuthResponse: {
        type: 'object',
        properties: { user: ref('User'), token: { type: 'string' } },
      },
      Project: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Skripsi' },
          description: { type: ['string', 'null'] },
          color: { type: ['string', 'null'], example: '#ff8800' },
          userId: { type: 'string', format: 'uuid' },
          ...timestamps,
        },
      },
      ProjectWithCount: {
        allOf: [
          ref('Project'),
          {
            type: 'object',
            properties: {
              _count: { type: 'object', properties: { todos: { type: 'integer', description: 'Total todo' } } },
              doneCount: { type: 'integer', description: 'Todo yang sudah selesai' },
            },
          },
        ],
      },
      ProjectWithTodos: {
        allOf: [ref('Project'), { type: 'object', properties: { todos: { type: 'array', items: ref('Todo') } } }],
      },
      Todo: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          title: { type: 'string', example: 'Kerjakan Bab 1' },
          description: { type: ['string', 'null'] },
          isDone: { type: 'boolean' },
          dueDate: { type: ['string', 'null'], format: 'date-time' },
          priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] },
          userId: { type: 'string', format: 'uuid' },
          projectId: { type: ['string', 'null'], format: 'uuid', description: 'null = Inbox' },
          ...timestamps,
        },
      },
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              details: {
                type: 'array',
                items: { type: 'object', properties: { path: { type: 'string' }, message: { type: 'string' } } },
              },
            },
          },
        },
      },
    },
    responses: {
      BadRequest: ok('Input tidak valid', ref('Error')),
      Unauthorized: ok('Token tidak ada / tidak valid', ref('Error')),
      NotFound: ok('Tidak ditemukan atau bukan milik user', ref('Error')),
    },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Daftar akun baru',
        security: [],
        requestBody: body(registerSchema),
        responses: {
          201: ok('Berhasil daftar', ref('AuthResponse')),
          400: errors[400],
          409: ok('Email sudah terdaftar', ref('Error')),
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login',
        security: [],
        requestBody: body(loginSchema),
        responses: { 200: ok('Berhasil login', ref('AuthResponse')), 400: errors[400], 401: errors[401] },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Profil user yang sedang login',
        responses: {
          200: ok('Profil', { type: 'object', properties: { user: ref('User') } }),
          401: errors[401],
        },
      },
    },
    '/projects': {
      get: {
        tags: ['Projects'],
        summary: 'List project (+ jumlah todo)',
        responses: { 200: ok('List project', { type: 'array', items: ref('ProjectWithCount') }), 401: errors[401] },
      },
      post: {
        tags: ['Projects'],
        summary: 'Buat project',
        requestBody: body(createProjectSchema),
        responses: { 201: ok('Project dibuat', ref('Project')), 400: errors[400], 401: errors[401] },
      },
    },
    '/projects/{id}': {
      parameters: [idParam],
      get: {
        tags: ['Projects'],
        summary: 'Detail project + todos',
        responses: { 200: ok('Detail project', ref('ProjectWithTodos')), ...errors },
      },
      patch: {
        tags: ['Projects'],
        summary: 'Ubah project',
        requestBody: body(updateProjectSchema),
        responses: { 200: ok('Project diubah', ref('Project')), ...errors },
      },
      delete: {
        tags: ['Projects'],
        summary: 'Hapus project (todo di dalamnya ikut terhapus)',
        responses: { 204: ok('Terhapus'), ...errors },
      },
    },
    '/projects/{id}/todos': {
      parameters: [idParam],
      get: {
        tags: ['Projects'],
        summary: 'Todo di dalam project',
        parameters: [boolQuery('isDone', 'Filter selesai / belum')],
        responses: { 200: ok('List todo', { type: 'array', items: ref('Todo') }), ...errors },
      },
    },
    '/todos': {
      get: {
        tags: ['Todos'],
        summary: 'List todo',
        parameters: [
          {
            name: 'projectId',
            in: 'query',
            required: false,
            description: 'Hanya todo di project ini',
            schema: { type: 'string', format: 'uuid' },
          },
          boolQuery('inbox', 'true = hanya todo tanpa project, false = hanya yang punya project'),
          boolQuery('isDone', 'Filter selesai / belum'),
        ],
        responses: {
          200: ok('List todo', { type: 'array', items: ref('Todo') }),
          400: errors[400],
          401: errors[401],
        },
      },
      post: {
        tags: ['Todos'],
        summary: 'Buat todo (tanpa projectId = Inbox)',
        requestBody: body(createTodoSchema),
        responses: { 201: ok('Todo dibuat', ref('Todo')), ...errors },
      },
    },
    '/todos/{id}': {
      parameters: [idParam],
      get: {
        tags: ['Todos'],
        summary: 'Detail todo',
        responses: { 200: ok('Detail todo', ref('Todo')), ...errors },
      },
      patch: {
        tags: ['Todos'],
        summary: 'Ubah todo (projectId: null = pindah ke Inbox)',
        requestBody: body(updateTodoSchema),
        responses: { 200: ok('Todo diubah', ref('Todo')), ...errors },
      },
      delete: {
        tags: ['Todos'],
        summary: 'Hapus todo',
        responses: { 204: ok('Terhapus'), ...errors },
      },
    },
    '/todos/{id}/toggle': {
      parameters: [idParam],
      patch: {
        tags: ['Todos'],
        summary: 'Balik status selesai (isDone)',
        responses: { 200: ok('Todo diubah', ref('Todo')), ...errors },
      },
    },
  },
};
