import { useState, type FormEvent } from 'react';
import { useDeleteTodo, useProjects, useUpdateTodo } from '../api/queries';
import type { Priority, Todo } from '../api/types';
import { ApiError } from '../lib/api';
import { fromDateInput, priorityLabel, toDateInput } from '../lib/format';
import { Button } from './ui/Button';
import { Dialog } from './ui/Dialog';
import { Field, Input, Select, Textarea } from './ui/Field';

interface Props {
  todo: Todo | null;
  onClose: () => void;
}

export function TodoDialog({ todo, onClose }: Props) {
  return (
    <Dialog open={todo !== null} onClose={onClose} title="Ubah todo">
      {todo && <TodoForm key={todo.id} todo={todo} onDone={onClose} />}
    </Dialog>
  );
}

function TodoForm({ todo, onDone }: { todo: Todo; onDone: () => void }) {
  const [title, setTitle] = useState(todo.title);
  const [description, setDescription] = useState(todo.description ?? '');
  const [dueDate, setDueDate] = useState(toDateInput(todo.dueDate));
  const [priority, setPriority] = useState<Priority>(todo.priority);
  const [projectId, setProjectId] = useState(todo.projectId ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const projects = useProjects();
  const update = useUpdateTodo();
  const remove = useDeleteTodo();
  const error = update.error instanceof ApiError ? update.error : null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    await update.mutateAsync({
      id: todo.id,
      title: title.trim(),
      description: description.trim() || null,
      dueDate: fromDateInput(dueDate),
      priority,
      projectId: projectId || null,
    });
    onDone();
  }

  async function handleDelete() {
    await remove.mutateAsync(todo.id);
    onDone();
  }

  return (
    <form onSubmit={(e) => void submit(e).catch(() => {})} className="flex flex-col gap-4">
      {error && !error.details.length && <p className="text-sm text-danger">{error.message}</p>}
      <Field label="Judul" error={error?.field('title')}>
        {(p) => <Input {...p} value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} />}
      </Field>
      <Field label="Catatan" error={error?.field('description')} hint="Opsional">
        {(p) => <Textarea {...p} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} />}
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Deadline" error={error?.field('dueDate')}>
          {(p) => <Input {...p} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />}
        </Field>
        <Field label="Prioritas">
          {(p) => (
            <Select {...p} value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {(['HIGH', 'MEDIUM', 'LOW'] as const).map((v) => (
                <option key={v} value={v}>
                  {priorityLabel[v]}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Project" error={error?.field('projectId')}>
        {(p) => (
          <Select {...p} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">Tanpa project</option>
            {projects.data?.map((proj) => (
              <option key={proj.id} value={proj.id}>
                {proj.name}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
        {confirmDelete ? (
          <div className="flex items-center gap-1">
            <span className="text-[13px] text-muted">Hapus todo ini?</span>
            <Button size="sm" variant="danger" onClick={() => void handleDelete()} disabled={remove.isPending}>
              Ya, hapus
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
              Batal
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="danger" onClick={() => setConfirmDelete(true)}>
            Hapus
          </Button>
        )}
        <div className="flex gap-2">
          <Button onClick={onDone}>Batal</Button>
          <Button type="submit" variant="primary" disabled={update.isPending || !title.trim()}>
            Simpan
          </Button>
        </div>
      </div>
    </form>
  );
}
