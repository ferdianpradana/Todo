import { z } from 'zod';

export const idParamSchema = z.object({ id: z.uuid('Invalid id') });
export type IdParam = z.infer<typeof idParamSchema>;

/** Query string boolean: "true" / "false" → boolean. */
export const booleanQuery = z.enum(['true', 'false']).transform((v) => v === 'true');
