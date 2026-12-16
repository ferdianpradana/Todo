// Harus sama dengan response backend — lihat ../Server/docs/SPEC.md & /api/docs

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectWithCount extends Project {
  /** total todo */
  _count: { todos: number };
  /** todo yang sudah selesai */
  doneCount: number;
}

export interface ProjectWithTodos extends Project {
  todos: Todo[];
}

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  isDone: boolean;
  dueDate: string | null;
  priority: Priority;
  userId: string;
  projectId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectInput {
  name: string;
  description?: string | null;
  color?: string | null;
}

export interface TodoInput {
  title: string;
  description?: string | null;
  dueDate?: string | null;
  priority?: Priority;
  projectId?: string | null;
  isDone?: boolean;
}

/** Filter list todo. `inbox` & `projectId` tidak boleh bersamaan. */
export interface TodoFilter {
  projectId?: string;
  inbox?: boolean;
  isDone?: boolean;
}
