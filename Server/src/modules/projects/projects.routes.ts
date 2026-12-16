import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { idParamSchema } from '../common.schema.js';
import * as projects from './projects.controller.js';
import { createProjectSchema, projectTodosQuerySchema, updateProjectSchema } from './projects.schema.js';

export const projectsRouter = Router();

projectsRouter.use(requireAuth);

projectsRouter.get('/', projects.list);
projectsRouter.post('/', validate({ body: createProjectSchema }), projects.create);
projectsRouter.get('/:id', validate({ params: idParamSchema }), projects.get);
projectsRouter.patch('/:id', validate({ params: idParamSchema, body: updateProjectSchema }), projects.update);
projectsRouter.delete('/:id', validate({ params: idParamSchema }), projects.remove);
projectsRouter.get(
  '/:id/todos',
  validate({ params: idParamSchema, query: projectTodosQuerySchema }),
  projects.listTodos,
);
