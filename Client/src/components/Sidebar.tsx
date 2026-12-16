import { FolderOpen, Inbox, LogOut, Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useProjects, useTodos } from '../api/queries';
import type { User } from '../api/types';
import { ProjectDialog } from './ProjectDialog';

interface Props {
  user: User | undefined;
  onNavigate?: () => void;
  onLogout: () => void;
}

function NavItem({ to, icon, label, count, end, onNavigate }: {
  to: string;
  icon: ReactNode;
  label: string;
  count?: number;
  end?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex h-8 items-center gap-2.5 rounded-[5px] px-2 text-sm ${
          isActive ? 'bg-hover font-medium text-text' : 'text-muted hover:bg-hover hover:text-text'
        }`
      }
    >
      <span className="flex w-4 shrink-0 justify-center">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count !== undefined && count > 0 && <span className="text-[12px] text-subtle tabular-nums">{count}</span>}
    </NavLink>
  );
}

export function Sidebar({ user, onNavigate, onLogout }: Props) {
  const projects = useProjects();
  const inboxOpen = useTodos({ inbox: true });
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  return (
    <nav aria-label="Navigasi utama" className="flex h-full flex-col bg-sidebar px-3 py-4">
      <p className="px-2 pb-4 text-[15px] font-semibold tracking-tight">Todo</p>

      <NavItem to="/projects" end icon={<FolderOpen size={15} />} label="Project" onNavigate={onNavigate} />

      <div className="mt-2 flex min-h-0 flex-1 flex-col gap-px overflow-y-auto">
        {projects.isError && <p className="px-2 py-1 text-[13px] text-danger">Gagal memuat project</p>}
        {projects.data?.map((p) => (
          <NavItem
            key={p.id}
            to={`/projects/${p.id}`}
            icon={<span className="size-2 rounded-full" style={{ backgroundColor: p.color ?? 'var(--subtle)' }} />}
            label={p.name}
            count={p._count.todos - p.doneCount}
            onNavigate={onNavigate}
          />
        ))}
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex h-8 items-center gap-2.5 rounded-[5px] px-2 text-left text-sm text-subtle hover:bg-hover hover:text-text"
        >
          <span className="flex w-4 justify-center">
            <Plus size={15} />
          </span>
          Project baru
        </button>
      </div>

      <div className="mt-4 border-t border-border pt-3">
        <NavItem
          to="/inbox"
          icon={<Inbox size={15} />}
          label="Tanpa project"
          count={inboxOpen.data?.filter((t) => !t.isDone).length}
          onNavigate={onNavigate}
        />
        <p className="mt-3 truncate px-2 text-[13px] text-muted" title={user?.email}>
          {user?.name ?? user?.email ?? '…'}
        </p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-1 flex h-8 w-full items-center gap-2.5 rounded-[5px] px-2 text-sm text-muted hover:bg-hover hover:text-text"
        >
          <LogOut size={15} />
          Keluar
        </button>
      </div>

      <ProjectDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(p) => {
          onNavigate?.();
          void navigate(`/projects/${p.id}`, { state: { justCreated: true } });
        }}
      />
    </nav>
  );
}
