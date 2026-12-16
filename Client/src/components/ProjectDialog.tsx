import { Check } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useCreateProject, useUpdateProject } from '../api/queries';
import type { Project } from '../api/types';
import { ApiError } from '../lib/api';
import { projectColors } from '../lib/format';
import { Button } from './ui/Button';
import { Dialog } from './ui/Dialog';
import { Field, Input, Textarea } from './ui/Field';

interface Props {
  open: boolean;
  onClose: () => void;
  /** Kalau diisi = mode ubah */
  project?: Project;
  onCreated?: (project: Project) => void;
}

export function ProjectDialog({ open, onClose, project, onCreated }: Props) {
  return (
    <Dialog open={open} onClose={onClose} title={project ? 'Ubah project' : 'Project baru'}>
      {/* key: reset form tiap dibuka */}
      <ProjectForm key={String(open) + (project?.id ?? '')} project={project} onDone={onClose} onCreated={onCreated} />
    </Dialog>
  );
}

function ProjectForm({
  project,
  onDone,
  onCreated,
}: {
  project?: Project;
  onDone: () => void;
  onCreated?: (project: Project) => void;
}) {
  const [name, setName] = useState(project?.name ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [color, setColor] = useState(project?.color ?? projectColors[0]!);
  const create = useCreateProject();
  const update = useUpdateProject();
  const mutation = project ? update : create;
  const error = mutation.error instanceof ApiError ? mutation.error : null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const body = { name: name.trim(), description: description.trim() || null, color };
    if (project) {
      await update.mutateAsync({ id: project.id, ...body });
    } else {
      const created = await create.mutateAsync(body);
      onCreated?.(created);
    }
    onDone();
  }

  return (
    <form onSubmit={(e) => void submit(e).catch(() => {})} className="flex flex-col gap-4">
      {error && !error.details.length && <p className="text-sm text-danger">{error.message}</p>}
      <Field label="Nama" error={error?.field('name')}>
        {(p) => (
          <Input {...p} value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
        )}
      </Field>
      <Field label="Deskripsi" error={error?.field('description')} hint="Opsional">
        {(p) => <Textarea {...p} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />}
      </Field>
      <fieldset>
        <legend className="mb-1.5 text-[13px] font-medium text-muted">Warna</legend>
        <div className="flex flex-wrap gap-2">
          {projectColors.map((c) => (
            <label key={c} className="cursor-pointer">
              <input
                type="radio"
                name="color"
                value={c}
                checked={color === c}
                onChange={() => setColor(c)}
                className="peer sr-only"
              />
              <span
                className="flex size-7 items-center justify-center rounded-full text-white ring-offset-2 ring-offset-surface peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
                style={{ backgroundColor: c }}
              >
                {color === c && <Check size={14} strokeWidth={3} />}
              </span>
              <span className="sr-only">{c}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex justify-end gap-2 pt-1">
        <Button onClick={onDone}>Batal</Button>
        <Button type="submit" variant="primary" disabled={mutation.isPending || !name.trim()}>
          {project ? 'Simpan' : 'Buat project'}
        </Button>
      </div>
    </form>
  );
}
