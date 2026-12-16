import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';
import { QuickAdd } from '../components/QuickAdd';
import { TodoList } from '../components/TodoList';

/** Todo yang belum masuk project mana pun. */
export function InboxPage() {
  return (
    <>
      <Link to="/projects" className="-ml-1 inline-flex items-center gap-0.5 text-[13px] text-muted hover:text-text">
        <ChevronLeft size={15} /> Project
      </Link>
      <header className="mt-3 mb-5">
        <h1 className="text-xl font-semibold tracking-tight">Tanpa project</h1>
        <p className="mt-1 text-sm text-muted">
          Catatan yang belum masuk project. Buka todo lalu pilih project untuk memindahkannya.
        </p>
      </header>
      <QuickAdd />
      <TodoList filter={{ inbox: true }} emptyText="Kosong. Semua todo sudah masuk project." />
    </>
  );
}
