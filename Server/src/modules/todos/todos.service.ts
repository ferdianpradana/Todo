import type { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { assertProjectOwned } from '../projects/projects.service.js';
import { todoOrderBy } from './todos.constants.js';
import type { CreateTodoInput, ListTodosQuery, UpdateTodoInput } from './todos.schema.js';

async function findOwnedTodo(userId: string, id: string) {
  const todo = await prisma.todo.findFirst({ where: { id, userId } });
  if (!todo) throw AppError.notFound('Todo');
  return todo;
}

export function listTodos(userId: string, query: ListTodosQuery) {
  const where: Prisma.TodoWhereInput = { userId, isDone: query.isDone };
  if (query.projectId) where.projectId = query.projectId;
  else if (query.inbox === true) where.projectId = null;
  else if (query.inbox === false) where.projectId = { not: null };

  return prisma.todo.findMany({ where, orderBy: todoOrderBy });
}

export async function createTodo(userId: string, input: CreateTodoInput) {
  if (input.projectId) await assertProjectOwned(userId, input.projectId);
  return prisma.todo.create({ data: { ...input, userId } });
}

export function getTodo(userId: string, id: string) {
  return findOwnedTodo(userId, id);
}

export async function updateTodo(userId: string, id: string, input: UpdateTodoInput) {
  await findOwnedTodo(userId, id);
  if (input.projectId) await assertProjectOwned(userId, input.projectId);
  return prisma.todo.update({ where: { id }, data: input });
}

export async function toggleTodo(userId: string, id: string) {
  const todo = await findOwnedTodo(userId, id);
  return prisma.todo.update({ where: { id }, data: { isDone: !todo.isDone } });
}

export async function deleteTodo(userId: string, id: string) {
  await findOwnedTodo(userId, id);
  await prisma.todo.delete({ where: { id } });
}
