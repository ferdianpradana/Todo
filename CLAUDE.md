# CLAUDE.md — Todo App (root)

Monorepo sederhana, dua bagian:

| Folder | Isi | Detail |
|---|---|---|
| [Server/](Server/) | Backend REST API — Express 5 + TypeScript + Prisma + PostgreSQL + JWT | [Server/CLAUDE.md](Server/CLAUDE.md), [Server/docs/SPEC.md](Server/docs/SPEC.md) |
| [Client/](Client/) | Frontend — React + Vite + Tailwind v4 + TanStack Query | [Client/CLAUDE.md](Client/CLAUDE.md), [Client/docs/SPEC.md](Client/docs/SPEC.md) |

Sebelum mengerjakan salah satu bagian, **baca CLAUDE.md dan docs/SPEC.md di folder itu**.
Arsitektur & langkah deploy ke VPS ada di [DEPLOY.md](DEPLOY.md).

## Konsep aplikasi
Alurnya **project dulu**: user bikin project (mis. "Onlimo") → masuk ke project → catat apa saja
yang masih kurang (todo) → centang kalau beres. Todo tanpa project tetap bisa ("Tanpa project" / Inbox).

## Cara kerja yang diinginkan user
- **Tulis/update .md dulu sebelum ngoding** (SPEC.md bagian terkait), baru implementasi sesuai .md itu.
- Fitur yang menyentuh API: update `Server/docs/SPEC.md` + `Client/docs/SPEC.md` kalau keduanya terpengaruh.
- UI ikut aturan desain "antislop" di `Client/docs/SPEC.md` bagian 5.
- Komunikasi pakai Bahasa Indonesia.

## Menjalankan
```bash
cd Server && npm run dev   # API  → http://localhost:3000  (Swagger: /api/docs)
cd Client && npm run dev   # UI   → http://localhost:5173
```
Staging: `npm run dev:staging` di kedua folder (API :3001, DB `todo_app_staging`).

## Hati-hati
- Cek dulu port 3000/3001/5173 sedang dipakai siapa sebelum menjalankan atau mematikan server —
  user sering sudah menjalankan dev server sendiri. Jangan matikan proses yang bukan milikmu.
- Test otomatis / uji coba jangan menulis ke DB development (`todo_app`); pakai staging atau `todo_app_test`.
