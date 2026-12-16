import { z } from 'zod';
import { booleanQuery } from '../common.schema.js';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color harus hex, mis. #ff8800');

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullish(),
  color: hexColor.nullish(),
});

export const updateProjectSchema = createProjectSchema
  .partial()
  .refine((d) => Object.keys(d).length > 0, 'Body tidak boleh kosong');

export const projectTodosQuerySchema = z.object({
  isDone: booleanQuery.optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ProjectTodosQuery = z.infer<typeof projectTodosQuerySchema>;
