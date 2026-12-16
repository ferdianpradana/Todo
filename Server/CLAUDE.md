# CLAUDE.md — Todo App Server

Backend REST API untuk Todo App. **Spesifikasi fitur ada di [docs/SPEC.md](docs/SPEC.md)** —
selalu baca itu dulu sebelum menambah/mengubah fitur, dan update SPEC.md kalau perilaku API berubah.

## Stack
- Node.js + Express 5 + TypeScript (ESM, `strict: true`)
- PostgreSQL + Prisma ORM
- Auth: JWT (`jsonwebtoken`) + `bcryptjs`
- Validasi: `zod`
- Test: `vitest` + `supertest`

## Commands
```bash
npm run dev                   # dev server (tsx watch) → :3000, DB todo_app
npm run dev:staging           # dev server pakai .env.staging → :3001, DB todo_app_staging
npm run build                 # prisma generate + compile ke dist/
npm start                     # jalankan hasil build (development)
npm run start:staging         # APP_ENV=staging, baca .env.staging
npm run start:production      # APP_ENV=production, baca .env.production
npm test                      # vitest (pakai DB todo_app_test)
npm run typecheck             # tsc --noEmit
npm run db:migrate            # prisma migrate dev (HANYA untuk development)
npm run db:deploy:staging     # terapkan migrasi ke DB staging
npm run db:deploy:production  # terapkan migrasi ke DB production
npm run db:studio             # prisma studio (lihat isi DB)
npm run version:patch|minor|major  # naikkan versi app di package.json
```

## Environment & Versioning
- `APP_ENV` = development | test | staging | production. Detail di SPEC.md bagian 6.
- Semua env var dibaca & divalidasi di `src/config/env.ts`; logika pemilihan file `.env.*`
  di-mirror di `prisma.config.ts` — kalau ubah salah satu, ubah keduanya.
- API diberi versi lewat URL: route baru didaftarkan di `src/routes/v1.ts`. Breaking change → `v2.ts`.
- **Jangan pernah** jalankan `prisma migrate dev/reset` ke staging/production. Pakai `db:deploy:*`.
- Tambah env var baru → update `env.ts` + ketiga file `.env*.example`.

## Struktur
```
src/
  index.ts              # start server
  app.ts                # express app, middleware global, mount routes
  config/env.ts         # env divalidasi zod — jangan baca process.env di tempat lain
  routes/v1.ts          # daftar router API versi 1 (/api/v1)
  docs/openapi.ts       # OpenAPI spec untuk Swagger UI (/api/docs), mati di production
  lib/prisma.ts         # PrismaClient singleton
  middlewares/          # auth (JWT), validate (zod), errorHandler
  utils/                # AppError, jwt, password
  modules/<fitur>/
    <fitur>.routes.ts      # definisi route + middleware
    <fitur>.controller.ts  # baca req, panggil service, kirim res (tipis)
    <fitur>.service.ts     # logika bisnis + query Prisma
    <fitur>.schema.ts      # zod schema body/query/params
```

## Konvensi
- Tidak pakai `any`. Tipe request body diambil dari `z.infer<typeof schema>`.
- Validasi input selalu lewat middleware `validate({ body, query, params })`.
- Error: `throw new AppError(status, message)` → ditangani `errorHandler`. Jangan `res.status(500)` manual.
- **Setiap query di service wajib filter `userId`** — user tidak boleh menyentuh data user lain.
  Data milik user lain dianggap tidak ada → 404.
- Jangan pernah mengembalikan `passwordHash` ke client.
- Import lokal pakai ekstensi `.js` (ESM), mis. `import { prisma } from '../lib/prisma.js'`.
- Format response & kode status ikuti SPEC.md bagian 5.
- Tambah/ubah endpoint → tambah test di `tests/` **dan** daftarkan di `src/docs/openapi.ts`
  (Swagger di `/api/docs`). Body request pakai `body(zodSchema)` supaya docs = validasi.
