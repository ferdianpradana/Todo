import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Modal pakai <dialog> native: focus trap, Escape, dan backdrop sudah dari browser. */
export function Dialog({ open, onClose, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      // autoFocus React jalan sebelum dialog terbuka → fokuskan manual: [data-autofocus], lalu field pertama
      el.querySelector<HTMLElement>('[data-autofocus], input:not([type=radio]), textarea, select')?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // klik backdrop
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-md border border-border bg-surface p-0 text-text shadow-[0_8px_30px_rgb(0_0_0/0.12)]"
    >
      {open && (
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="rounded p-1 text-subtle hover:bg-hover hover:text-text"
            >
              <X size={16} />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
