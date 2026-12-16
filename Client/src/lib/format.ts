import type { Priority } from '../api/types';

const DAY = 24 * 60 * 60 * 1000;

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** "Hari ini", "Besok", "Kemarin", atau "12 Des" / "12 Des 2027" kalau beda tahun. */
export function formatDue(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const diff = Math.round((startOfDay(date) - startOfDay(now)) / DAY);
  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Besok';
  if (diff === -1) return 'Kemarin';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  });
}

export function isOverdue(iso: string, now = new Date()): boolean {
  return startOfDay(new Date(iso)) < startOfDay(now);
}

/** ISO dari server → value untuk <input type="date"> (tanggal lokal). */
export function toDateInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Value <input type="date"> → ISO (jam 12 siang lokal supaya tidak geser hari karena zona waktu). */
export function fromDateInput(value: string): string | null {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y!, m! - 1, d!, 12).toISOString();
}

export const priorityLabel: Record<Priority, string> = {
  LOW: 'Rendah',
  MEDIUM: 'Sedang',
  HIGH: 'Tinggi',
};

/** Warna preset untuk project. */
export const projectColors = [
  '#2f6f4f',
  '#3b6ea5',
  '#8a5a9e',
  '#b5523b',
  '#c48a1d',
  '#5c7c3a',
  '#4d7f8a',
  '#7a7067',
];
