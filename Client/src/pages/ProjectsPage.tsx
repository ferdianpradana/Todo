import { ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useProjects, useTodos } from '../api/queries';
import { ProgressBar } from '../components/ProgressBar';
import { ProjectDialog } from '../components/ProjectDialog';
import { Button } from '../components/ui/Button';

/** Halaman depan: daftar project + progress. */
export function ProjectsPage() {
  const projects = useProjects();
  const inbox = useTodos({ inbox: true });
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const inboxOpen = inbox.data?.filter((t) => !t.isDone).length ?? 0;

  return (
    <>
      <header className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">Project</h1>
        {projects.data && projects.data.length > 0 && (
          <Button variant="primary" size="sm" onClick={() => setCreating(true)}>
            <Plus size={14} /> Project baru
          </Button>
        )}
      </header>

      {projects.isPending && <p className="text-sm text-subtle">Memuat…</p>}
      {projects.isError && (
        <div className="flex items-center gap-3 text-sm text-muted">
          <span>{projects.error.message}</span>
          <Button size="sm" onClick={() => void projects.refetch()}>
            Coba lagi
          </Button>
        </div>
      )}

      {projects.data?.length === 0 && (
        <div className="rounded-md border border-dashed border-border px-5 py-8">
          <p className="text-sm text-text">Belum ada project.</p>
          <p className="mt-1 text-sm text-muted">
            Buat project dulu, mis. "Onlimo", lalu catat apa saja yang masih kurang di dalamnya.
          </p>
          <Button variant="primary" className="mt-4" onClick={() => setCreating(true)}>
            <Plus size={15} /> Buat project pertama
          </Button>
        </div>
      )}

      {projects.data && projects.data.length > 0 && (
        <ul className="border-t border-border">
          {projects.data.map((p) => {
            const total = p._count.todos;
            const remaining = total - p.doneCount;
            return (
              <li key={p.id} className="border-b border-border">
                <Link to={`/projects/${p.id}`} className="group flex items-start gap-3 px-1 py-4 hover:bg-hover/50">
                  <span
                    className="mt-1.5 size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: p.color ?? 'var(--subtle)' }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-[15px] font-medium">{p.name}</span>
                      <span
                        className={`shrink-0 text-[13px] tabular-nums ${
                          total > 0 && remaining === 0 ? 'font-medium text-accent' : 'text-muted'
                        }`}
                      >
                        {total === 0 ? '' : remaining === 0 ? 'Beres' : `${remaining} kurang`}
                      </span>
                    </div>
                    {p.description && <p className="mt-0.5 truncate text-[13px] text-muted">{p.description}</p>}
                    <div className="mt-2">
                      <ProgressBar done={p.doneCount} total={total} color={p.color} />
                    </div>
                  </div>
                  <ChevronRight size={16} className="mt-1 shrink-0 text-subtle group-hover:text-text" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {projects.data && (
        <Link
          to="/inbox"
          className="mt-6 flex items-center justify-between rounded-[5px] px-1 py-2 text-sm text-muted hover:bg-hover/50 hover:text-text"
        >
          <span>
            Tanpa project
            {inboxOpen > 0 && <span className="text-subtle"> · {inboxOpen} todo</span>}
          </span>
          <ChevronRight size={16} className="text-subtle" />
        </Link>
      )}

      <ProjectDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(p) => void navigate(`/projects/${p.id}`, { state: { justCreated: true } })}
      />
    </>
  );
}
