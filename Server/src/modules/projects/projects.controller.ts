import type { Request, Response } from 'express';
import { getUserId } from '../../middlewares/auth.js';
import type { IdParam } from '../common.schema.js';
import type { CreateProjectInput, ProjectTodosQuery, UpdateProjectInput } from './projects.schema.js';
import * as service from './projects.service.js';

export async function list(req: Request, res: Response) {
  res.json(await service.listProjects(getUserId(req)));
}

export async function create(req: Request<object, object, CreateProjectInput>, res: Response) {
  res.status(201).json(await service.createProject(getUserId(req), req.body));
}

export async function get(req: Request<IdParam>, res: Response) {
  res.json(await service.getProject(getUserId(req), req.params.id));
}

export async function update(req: Request<IdParam, object, UpdateProjectInput>, res: Response) {
  res.json(await service.updateProject(getUserId(req), req.params.id, req.body));
}

export async function remove(req: Request<IdParam>, res: Response) {
  await service.deleteProject(getUserId(req), req.params.id);
  res.status(204).end();
}

export async function listTodos(req: Request<IdParam>, res: Response<unknown, { query: ProjectTodosQuery }>) {
  res.json(await service.listProjectTodos(getUserId(req), req.params.id, res.locals.query));
}
