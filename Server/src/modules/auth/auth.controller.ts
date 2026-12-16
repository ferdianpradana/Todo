import type { Request, Response } from 'express';
import { getUserId } from '../../middlewares/auth.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';
import * as authService from './auth.service.js';

export async function register(req: Request<object, object, RegisterInput>, res: Response) {
  res.status(201).json(await authService.register(req.body));
}

export async function login(req: Request<object, object, LoginInput>, res: Response) {
  res.json(await authService.login(req.body));
}

export async function me(req: Request, res: Response) {
  res.json({ user: await authService.getMe(getUserId(req)) });
}
