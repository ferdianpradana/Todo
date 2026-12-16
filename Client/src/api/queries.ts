import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { setToken } from '../lib/auth';
import type {
  AuthResponse,
  Project,
  ProjectInput,
  ProjectWithCount,
  Todo,
  TodoFilter,
  TodoInput,
  User,
} from './types';

export const keys = {
  me: ['me'] as const,
  projects: ['projects'] as const,
  todos: ['todos'] as const,
  todoList: (filter: TodoFilter) => ['todos', filter] as const,
};

/** Todo berubah → list todo & jumlah todo di project ikut berubah. */
function invalidateTodoData(qc: QueryClient) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: keys.todos }),
    qc.invalidateQueries({ queryKey: keys.projects }),
  ]);
}

// ---------- Auth ----------

export function useMe(enabled = true) {
  return useQuery({
    queryKey: keys.me,
    queryFn: () => api<{ user: User }>('/auth/me').then((r) => r.user),
    enabled,
    retry: false,
  });
}

function useAuthMutation(path: '/auth/login' | '/auth/register') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; password: string; name?: string }) =>
      api<AuthResponse>(path, { method: 'POST', body }),
    onSuccess: ({ user, token }) => {
      setToken(token);
      qc.clear();
      qc.setQueryData(keys.me, user);
    },
  });
}

export const useLogin = () => useAuthMutation('/auth/login');
export const useRegister = () => useAuthMutation('/auth/register');

// ---------- Projects ----------

export function useProjects() {
  return useQuery({
    queryKey: keys.projects,
    queryFn: () => api<ProjectWithCount[]>('/projects'),
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProjectInput) => api<Project>('/projects', { method: 'POST', body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.projects }),
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: Partial<ProjectInput> & { id: string }) =>
      api<Project>(`/projects/${id}`, { method: 'PATCH', body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.projects }),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/projects/${id}`, { method: 'DELETE' }),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: keys.todoList({ projectId: id }) });
      return invalidateTodoData(qc);
    },
  });
}

// ---------- Todos ----------

export function useTodos(filter: TodoFilter) {
  return useQuery({
    queryKey: keys.todoList(filter),
    queryFn: () => api<Todo[]>('/todos', { query: { ...filter } }),
  });
}

export function useCreateTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: TodoInput) => api<Todo>('/todos', { method: 'POST', body }),
    onSuccess: () => invalidateTodoData(qc),
  });
}

export function useUpdateTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: Partial<TodoInput> & { id: string }) =>
      api<Todo>(`/todos/${id}`, { method: 'PATCH', body }),
    onSuccess: () => invalidateTodoData(qc),
  });
}

export function useDeleteTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/todos/${id}`, { method: 'DELETE' }),
    onSuccess: () => invalidateTodoData(qc),
  });
}

/** Toggle selesai dengan optimistic update: UI langsung berubah, rollback kalau gagal. */
export function useToggleTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<Todo>(`/todos/${id}/toggle`, { method: 'PATCH' }),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: keys.todos });
      const snapshot = qc.getQueriesData<Todo[]>({ queryKey: keys.todos });
      qc.setQueriesData<Todo[]>({ queryKey: keys.todos }, (list) =>
        list?.map((t) => (t.id === id ? { ...t, isDone: !t.isDone } : t)),
      );
      return { snapshot };
    },
    onError: (_err, _id, ctx) => {
      ctx?.snapshot.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => invalidateTodoData(qc),
  });
}
