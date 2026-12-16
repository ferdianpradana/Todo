import { z } from 'zod';
import { booleanQuery } from '../common.schema.js';

export const priorityEnum = z.enum(['LOW', 'MEDIUM', 'HIGH']);

export const createTodoSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).nullish(),
  dueDate: z.coerce.date().nullish(),
  priority: priorityEnum.optional(),
  /** null / tidak diisi = Inbox */
  projectId: z.uuid('Invalid projectId').nullish(),
});

export const updateTodoSchema = createTodoSchema
  .extend({ isDone: z.boolean() })
  .partial()
  .refine((d) => Object.keys(d).length > 0, 'Body tidak boleh kosong');

export const listTodosQuerySchema = z
  .object({
    projectId: z.uuid('Invalid projectId').optional(),
    inbox: booleanQuery.optional(),
    isDone: booleanQuery.optional(),
  })
  .refine((q) => !(q.projectId && q.inbox), 'Pilih salah satu: projectId atau inbox');

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type ListTodosQuery = z.infer<typeof listTodosQuerySchema>;
