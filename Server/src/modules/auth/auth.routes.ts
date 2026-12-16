import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import * as auth from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.schema.js';

export const authRouter = Router();

authRouter.post('/register', validate({ body: registerSchema }), auth.register);
authRouter.post('/login', validate({ body: loginSchema }), auth.login);
authRouter.get('/me', requireAuth, auth.me);
