import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { todoOrderBy } from '../todos/todos.constants.js';
import type { CreateProjectInput, ProjectTodosQuery, UpdateProjectInput } from './projects.schema.js';

/** Pastikan project ada & milik user; kalau tidak → 404. */
export async function assertProjectOwned(userId: string, projectId: string) {
  const project = await prisma.project.findFirst({ where: { id: projectId, userId } });
  if (!project) throw AppError.notFound('Project');
  return project;
}

/** List project + jumlah todo total (_count.todos) & yang sudah selesai (doneCount) untuk progress. */
export async function listProjects(userId: string) {
  const [projects, done] = await Promise.all([
    prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { todos: true } } },
    }),
    prisma.todo.groupBy({
      by: ['projectId'],
      where: { userId, isDone: true, projectId: { not: null } },
      _count: { _all: true },
    }),
  ]);
  const doneByProject = new Map(done.map((d) => [d.projectId, d._count._all]));
  return projects.map((p) => ({ ...p, doneCount: doneByProject.get(p.id) ?? 0 }));
}

export function createProject(userId: string, input: CreateProjectInput) {
  return prisma.project.create({ data: { ...input, userId } });
}

export async function getProject(userId: string, id: string) {
  const project = await prisma.project.findFirst({
    where: { id, userId },
    include: { todos: { orderBy: todoOrderBy } },
  });
  if (!project) throw AppError.notFound('Project');
  return project;
}

export async function updateProject(userId: string, id: string, input: UpdateProjectInput) {
  await assertProjectOwned(userId, id);
  return prisma.project.update({ where: { id }, data: input });
}

export async function deleteProject(userId: string, id: string) {
  await assertProjectOwned(userId, id);
  // Todo di dalamnya ikut terhapus (onDelete: Cascade)
  await prisma.project.delete({ where: { id } });
}

export async function listProjectTodos(userId: string, id: string, query: ProjectTodosQuery) {
  await assertProjectOwned(userId, id);
  return prisma.todo.findMany({
    where: { userId, projectId: id, isDone: query.isDone },
    orderBy: todoOrderBy,
  });
}
