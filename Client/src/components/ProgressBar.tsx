/** Progress project: bar tipis + "X dari Y selesai". */
export function ProgressBar({ done, total, color }: { done: number; total: number; color?: string | null }) {
  if (total === 0) return <p className="text-[12.5px] text-subtle">Belum ada todo</p>;
  const pct = Math.round((done / total) * 100);
  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${done} dari ${total} selesai`}
        className="h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-hover"
      >
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color ?? 'var(--accent)' }} />
      </div>
      <span className="shrink-0 text-[12.5px] text-muted tabular-nums">
        {done} dari {total} selesai
      </span>
    </div>
  );
}
