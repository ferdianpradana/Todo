import type { Prisma } from '../../generated/prisma/client.js';

/** Urutan default list todo: belum selesai dulu, lalu yang terbaru. */
export const todoOrderBy: Prisma.TodoOrderByWithRelationInput[] = [
  { isDone: 'asc' },
  { createdAt: 'desc' },
];
