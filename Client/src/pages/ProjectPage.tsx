import { ChevronLeft, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { useDeleteProject, useProjects } from '../api/queries';
import type { ProjectWithCount } from '../api/types';
import { ProgressBar } from '../components/ProgressBar';
import { ProjectDialog } from '../components/ProjectDialog';
import { QuickAdd } from '../components/QuickAdd';
import { TodoList } from '../components/TodoList';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';

/** Isi project: apa saja yang masih kurang. */
export function ProjectPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const justCreated = (location.state as { justCreated?: boolean } | null)?.justCreated === true;
  const projects = useProjects();
  const project = projects.data?.find((p) => p.id === id);

  if (projects.isPending) return <p className="text-sm text-subtle">Memuat…</p>;
  if (projects.isError) return <p className="text-sm text-danger">{projects.error.message}</p>;
  if (!project) return <Navigate to="/projects" replace />;

  return (
    <>
      <Link to="/projects" className="-ml-1 inline-flex items-center gap-0.5 text-[13px] text-muted hover:text-text">
        <ChevronLeft size={15} /> Project
      </Link>

      <header className="mt-3 mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
            <span className="size-3 rounded-full" style={{ backgroundColor: project.color ?? 'var(--subtle)' }} />
            {project.name}
          </h1>
          <ProjectActions project={project} />
        </div>
        {project.description && <p className="mt-1 text-sm text-muted">{project.description}</p>}
        <div className="mt-3">
          <ProgressBar done={project.doneCount} total={project._count.todos} color={project.color} />
        </div>
      </header>

      <QuickAdd
        key={project.id}
        projectId={project.id}
        placeholder={`Apa yang masih kurang di ${project.name}?`}
        autoFocus={justCreated}
      />
      <TodoList key={`list-${project.id}`} filter={{ projectId: project.id }} emptyText="Belum ada yang kurang. Tulis di atas." />
    </>
  );
}

function ProjectActions({ project }: { project: ProjectWithCount }) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const remove = useDeleteProject();
  const navigate = useNavigate();
  const count = project._count.todos;

  return (
    <div className="flex items-center gap-1">
      <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
        <Pencil size={13} /> Ubah
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setDeleting(true)} aria-label="Hapus project">
        <Trash2 size={13} />
      </Button>

      <ProjectDialog open={editing} onClose={() => setEditing(false)} project={project} />

      <Dialog open={deleting} onClose={() => setDeleting(false)} title="Hapus project?">
        <p className="text-sm text-muted">
          Project <strong className="font-medium text-text">{project.name}</strong>{' '}
          {count > 0 ? (
            <>
              dan <strong className="font-medium text-danger">{count} todo di dalamnya</strong> akan ikut terhapus.
            </>
          ) : (
            'akan dihapus.'
          )}{' '}
          Tindakan ini tidak bisa dibatalkan.
        </p>
        {remove.error && <p className="mt-3 text-sm text-danger">{remove.error.message}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={() => setDeleting(false)} data-autofocus>
            Batal
          </Button>
          <Button
            variant="primary"
            className="bg-danger! hover:opacity-90"
            disabled={remove.isPending}
            onClick={() =>
              remove.mutate(project.id, {
                onSuccess: () => {
                  setDeleting(false);
                  void navigate('/projects', { replace: true });
                },
              })
            }
          >
            Hapus project
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
