# CLAUDE.md — Todo App Client

Frontend Todo App. **Spesifikasi UI & aturan desain ada di [docs/SPEC.md](docs/SPEC.md)** — baca
dulu sebelum mengubah tampilan/fitur, dan update SPEC.md kalau perilaku berubah.
Backend ada di `../Server` (kontrak API: `../Server/docs/SPEC.md`, Swagger `http://localhost:3000/api/docs`).

## Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`, konfigurasi lewat `@theme` di `src/index.css`, tanpa tailwind.config)
- React Router (data fetching TIDAK lewat loader, pakai TanStack Query)
- TanStack Query untuk semua data server
- Ikon: `lucide-react`

## Commands
```bash
npm run dev          # :5173, API development (:3000)
npm run dev:staging  # :5173, API staging (:3001)
npm run build        # typecheck + build produksi ke dist/
npm run typecheck    # tsc --noEmit
```
Backend harus jalan (`cd ../Server && npm run dev`) supaya data muncul.

## Struktur
```
src/
  main.tsx              # mount React, QueryClient, Router
  App.tsx               # definisi route
  index.css             # Tailwind + design token (CSS variable, light/dark)
  lib/api.ts            # fetch wrapper: base URL, token, ApiError, 401 → logout
  lib/auth.ts           # simpan/hapus token di localStorage
  lib/format.ts         # format tanggal & label prioritas
  api/types.ts          # tipe response backend (User, Project, Todo)
  api/queries.ts        # useQuery/useMutation hooks + query keys
  components/           # Sidebar, TodoList, TodoItem, QuickAdd, ProgressBar, TodoDialog, ProjectDialog
  components/ui/        # Button, Input, Field, Dialog (pakai <dialog> native)
  layouts/AppLayout.tsx # sidebar + area utama, cek login
  pages/                # AuthPage (login+register), ProjectsPage (depan), ProjectPage (isi project), InboxPage (tanpa project)
```

## Konvensi
- **Jangan panggil `fetch` langsung di komponen** — selalu lewat hook di `api/queries.ts`.
- Setelah mutation, invalidate query terkait (todo berubah → `todos` & `projects` karena ada jumlah todo).
- Tipe di `api/types.ts` harus sama dengan backend. Kalau backend berubah, update di sini.
- Tidak pakai `any`. Tidak pakai library komponen (MUI, shadcn, dll) — komponen sendiri di `components/ui`.
- Warna hanya lewat token (`bg-surface`, `text-muted`, `bg-accent`, ...) yang didefinisikan di `index.css`,
  jangan hardcode `bg-purple-500` dsb. Ikuti aturan desain "antislop" di SPEC.md bagian 5.
- Teks UI Bahasa Indonesia.
