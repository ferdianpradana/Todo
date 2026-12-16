import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useCreateTodo } from '../api/queries';

interface Props {
  /** kosong = Tanpa project (Inbox) */
  projectId?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

/** Input tambah todo — Enter untuk simpan. */
export function QuickAdd({ projectId, placeholder = 'Tambah todo…', autoFocus = false }: Props) {
  const [title, setTitle] = useState('');
  const create = useCreateTodo();

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;
    create.mutate({ title: value, projectId: projectId ?? null }, { onSuccess: () => setTitle('') });
  }

  return (
    <form onSubmit={submit}>
      <label className="flex items-center gap-2.5 rounded-[5px] border border-border bg-surface px-3 py-2.5 focus-within:border-accent">
        <Plus size={16} className="shrink-0 text-subtle" aria-hidden />
        <span className="sr-only">{placeholder}</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={placeholder}
          maxLength={200}
          autoFocus={autoFocus}
          readOnly={create.isPending}
          className="w-full bg-transparent text-sm placeholder:text-subtle focus:outline-none"
        />
        {title.trim() && <kbd className="shrink-0 text-[11px] text-subtle">Enter</kbd>}
      </label>
      {create.error && <p className="mt-1.5 text-[13px] text-danger">{create.error.message}</p>}
    </form>
  );
}
