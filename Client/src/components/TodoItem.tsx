import { Check } from 'lucide-react';
import { useToggleTodo } from '../api/queries';
import type { Todo } from '../api/types';
import { formatDue, isOverdue, priorityLabel } from '../lib/format';

interface Props {
  todo: Todo;
  onOpen: (todo: Todo) => void;
}

export function TodoItem({ todo, onOpen }: Props) {
  const toggle = useToggleTodo();
  const overdue = todo.dueDate && !todo.isDone && isOverdue(todo.dueDate);

  return (
    <li className="group flex items-start gap-3 border-b border-border px-1 py-2.5 last:border-b-0">
      <button
        type="button"
        role="checkbox"
        aria-checked={todo.isDone}
        aria-label={`Tandai "${todo.title}" ${todo.isDone ? 'belum selesai' : 'selesai'}`}
        onClick={() => toggle.mutate(todo.id)}
        className={`mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors ${
          todo.isDone
            ? 'border-accent bg-accent text-accent-fg'
            : todo.priority === 'HIGH'
              ? 'border-danger hover:bg-danger-soft'
              : 'border-subtle hover:border-accent hover:bg-accent-soft'
        }`}
      >
        {todo.isDone && <Check size={12} strokeWidth={3} />}
      </button>

      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onOpen(todo)}
          className={`block w-full truncate text-left text-sm ${todo.isDone ? 'text-subtle line-through' : 'text-text'}`}
        >
          {todo.title}
        </button>
        {todo.description && !todo.isDone && (
          <p className="mt-0.5 truncate text-[13px] text-subtle">{todo.description}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3 pt-px text-[12.5px] text-muted">
        {todo.priority !== 'MEDIUM' && !todo.isDone && (
          <span className={todo.priority === 'HIGH' ? 'font-medium text-danger' : 'text-subtle'}>
            {priorityLabel[todo.priority]}
          </span>
        )}
        {todo.dueDate && (
          <time dateTime={todo.dueDate} className={overdue ? 'font-medium text-danger' : ''}>
            {formatDue(todo.dueDate)}
          </time>
        )}
      </div>
    </li>
  );
}
