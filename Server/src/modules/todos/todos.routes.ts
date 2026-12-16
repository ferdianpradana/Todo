import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { idParamSchema } from '../common.schema.js';
import * as todos from './todos.controller.js';
import { createTodoSchema, listTodosQuerySchema, updateTodoSchema } from './todos.schema.js';

export const todosRouter = Router();

todosRouter.use(requireAuth);

todosRouter.get('/', validate({ query: listTodosQuerySchema }), todos.list);
todosRouter.post('/', validate({ body: createTodoSchema }), todos.create);
todosRouter.get('/:id', validate({ params: idParamSchema }), todos.get);
todosRouter.patch('/:id', validate({ params: idParamSchema, body: updateTodoSchema }), todos.update);
todosRouter.patch('/:id/toggle', validate({ params: idParamSchema }), todos.toggle);
todosRouter.delete('/:id', validate({ params: idParamSchema }), todos.remove);
