import type { Request, Response } from 'express';
import { getUserId } from '../../middlewares/auth.js';
import type { IdParam } from '../common.schema.js';
import type { CreateTodoInput, ListTodosQuery, UpdateTodoInput } from './todos.schema.js';
import * as service from './todos.service.js';

export async function list(req: Request, res: Response<unknown, { query: ListTodosQuery }>) {
  res.json(await service.listTodos(getUserId(req), res.locals.query));
}

export async function create(req: Request<object, object, CreateTodoInput>, res: Response) {
  res.status(201).json(await service.createTodo(getUserId(req), req.body));
}

export async function get(req: Request<IdParam>, res: Response) {
  res.json(await service.getTodo(getUserId(req), req.params.id));
}

export async function update(req: Request<IdParam, object, UpdateTodoInput>, res: Response) {
  res.json(await service.updateTodo(getUserId(req), req.params.id, req.body));
}

export async function toggle(req: Request<IdParam>, res: Response) {
  res.json(await service.toggleTodo(getUserId(req), req.params.id));
}

export async function remove(req: Request<IdParam>, res: Response) {
  await service.deleteTodo(getUserId(req), req.params.id);
  res.status(204).end();
}
