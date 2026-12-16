import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useTodos } from '../api/queries';
import type { Todo, TodoFilter } from '../api/types';
import { Button } from './ui/Button';
import { TodoDialog } from './TodoDialog';
import { TodoItem } from './TodoItem';

interface Props {
  filter: Omit<TodoFilter, 'isDone'>;
  emptyText: string;
}

/** Dua bagian: "Masih kurang" (belum selesai) lalu "Sudah selesai" (bisa dibuka/tutup). */
export function TodoList({ filter, emptyText }: Props) {
  const todos = useTodos(filter);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [showDone, setShowDone] = useState(false);

  if (todos.isPending) {
    return (
      <ul aria-label="Memuat todo" className="mt-6">
        {[70, 45, 60].map((w) => (
          <li key={w} className="flex items-center gap-3 border-b border-border px-1 py-3">
            <span className="size-[18px] rounded-full bg-hover" />
            <span className="h-3 rounded bg-hover" style={{ width: `${w}%` }} />
          </li>
        ))}
      </ul>
    );
  }

  if (todos.isError) {
    return (
      <div className="mt-6 flex items-center gap-3 text-sm text-muted">
        <span>{todos.error.message}</span>
        <Button size="sm" onClick={() => void todos.refetch()}>
          Coba lagi
        </Button>
      </div>
    );
  }

  const open = todos.data.filter((t) => !t.isDone);
  const done = todos.data.filter((t) => t.isDone);

  return (
    <>
      <section aria-labelledby="open-heading" className="mt-6">
        <h2 id="open-heading" className="px-1 pb-1 text-[11.5px] font-semibold tracking-wide text-subtle uppercase">
          Masih kurang · {open.length}
        </h2>
        {open.length === 0 ? (
          <p className="px-1 py-3 text-sm text-subtle">
            {done.length > 0 ? 'Semua sudah beres.' : emptyText}
          </p>
        ) : (
          <ul>
            {open.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onOpen={setEditing} />
            ))}
          </ul>
        )}
      </section>

      {done.length > 0 && (
        <section className="mt-6">
          <button
            type="button"
            onClick={() => setShowDone((v) => !v)}
            aria-expanded={showDone}
            className="flex items-center gap-1 px-1 pb-1 text-[11.5px] font-semibold tracking-wide text-subtle uppercase hover:text-text"
          >
            <ChevronRight size={13} className={`transition-transform ${showDone ? 'rotate-90' : ''}`} />
            Sudah selesai · {done.length}
          </button>
          {showDone && (
            <ul>
              {done.map((todo) => (
                <TodoItem key={todo.id} todo={todo} onOpen={setEditing} />
              ))}
            </ul>
          )}
        </section>
      )}

      <TodoDialog todo={editing} onClose={() => setEditing(null)} />
    </>
  );
}
