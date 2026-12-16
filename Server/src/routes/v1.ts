import { Router } from 'express';
import { authRouter } from '../modules/auth/auth.routes.js';
import { projectsRouter } from '../modules/projects/projects.routes.js';
import { todosRouter } from '../modules/todos/todos.routes.js';

/** API versi 1 → /api/v1/... */
export const v1Router = Router();

v1Router.use('/auth', authRouter);
v1Router.use('/projects', projectsRouter);
v1Router.use('/todos', todosRouter);
