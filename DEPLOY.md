# DEPLOY.md — Todo App

> Dokumen arsitektur deploy. Detail fitur ada di `Server/docs/SPEC.md` dan `Client/docs/SPEC.md`.

**Live**: https://todo.ferdiandev.com (production) · https://staging.todo.ferdiandev.com (staging)
VPS: `202.155.13.172` (root, Ubuntu 24.04). Kode di VPS: `/opt/todo-app` (git pull dari GitHub,
repo private pakai deploy key).

## 1. Infrastruktur

Satu VPS (Ubuntu 24.04, root) jalanin staging **dan** production sekaligus, dibedakan lewat
subdomain + port, bukan server terpisah.

| Subdomain | Fungsi | Diteruskan ke |
|---|---|---|
| `todo.ferdiandev.com` | Client production (static) | Nginx serve langsung dari `/var/www/todo/production` |
| `api.todo.ferdiandev.com` | Server production | `127.0.0.1:4000` (PM2: `todo-api-production`) |
| `staging.todo.ferdiandev.com` | Client staging (static) | Nginx serve langsung dari `/var/www/todo/staging` |
| `staging-api.todo.ferdiandev.com` | Server staging | `127.0.0.1:4001` (PM2: `todo-api-staging`) |

Semua A record DNS menunjuk ke IP VPS yang sama.

## 2. Komponen di VPS

- **PostgreSQL** self-hosted satu instance, dua database: `todo_app_production`, `todo_app_staging`
  (role Postgres terpisah per database, password beda).
- **Kode**: satu `git clone` di `/opt/todo-app` dari GitHub (repo private, akses pakai deploy key
  SSH read-only). `git pull` untuk update, tidak clone ulang.
- **Server**: satu `npm run build` menghasilkan `Server/dist/` yang dipakai **kedua** proses PM2
  (production & staging) — yang beda hanya `APP_ENV` & `.env.<env>` yang dibaca saat start
  (lihat `Server/src/config/env.ts`), jadi `PORT` tiap environment diset lewat file `.env.<env>`
  masing-masing (4000 / 4001), bukan env PM2.
- **Client**: **dua** hasil build terpisah, karena `VITE_API_URL` di-bake saat build time:
  - `npm run build` (mode production, baca `.env.production`) → disalin ke `/var/www/todo/production`
  - `npm run build:staging` (mode staging, baca `.env.staging`) → disalin ke `/var/www/todo/staging`

  `.env.production` dan `.env.staging` di Client **tidak sama** dengan punya mesin dev lokal
  (yang nunjuk `localhost`) — di VPS dibuat baru nunjuk domain asli, dan keduanya di-gitignore
  (tidak pernah dikomit).
- **Nginx**: reverse proxy untuk 2 subdomain API, static file serving untuk 2 subdomain Client,
  HTTPS lewat Certbot (Let's Encrypt) untuk ke-4 subdomain.
- **PM2**: process manager, auto-restart kalau crash, `pm2 startup` + `pm2 save` supaya hidup lagi
  setelah VPS reboot.

## 3. Alur deploy ulang (setelah setup awal)

```bash
cd /opt/todo-app
git pull
cd Server && npm ci && npm run build
# migration baru kalau ada:
npm run db:deploy:production   # atau db:deploy:staging
pm2 restart todo-api-production todo-api-staging

cd ../Client
npm ci
npm run build && rsync -a --delete dist/ /var/www/todo/production/
npm run build:staging && rsync -a --delete dist/ /var/www/todo/staging/
```

`Client/.env.production` & `Client/.env.staging` di VPS dibuat manual sekali (isinya
`VITE_API_URL` ke domain asli), digitignore jadi `git pull` tidak pernah menimpanya.

## 4. Data

Data awal dipindah dari database development lokal (`todo_app`) ke `todo_app_production` di VPS
lewat `pg_dump` (lokal) → upload dump → `psql`/`pg_restore` di VPS. Setelah itu, `todo_app` lokal
dan `todo_app_production` di VPS **terpisah** — tidak ada sinkronisasi otomatis.

## 5. Troubleshooting

- **Certbot/curl timeout ke Let's Encrypt** (`ReadTimeout host='acme-v02.api.letsencrypt.org'`):
  VPS ini punya IPv6 yang ke-advertise tapi nggak ke-route (AAAA ada, konek timeout), sementara
  IPv4 normal. Fix: di `/etc/gai.conf` uncomment baris `precedence ::ffff:0:0/96  100` supaya
  resolver OS prioritaskan IPv4. Cek dulu dengan `curl -6 https://acme-v02.api.letsencrypt.org/directory`
  (timeout = ini penyebabnya) vs `curl -4 ...` (harus 200).

## 6. Belum dikerjakan

- CI/CD otomatis (saat ini deploy manual lewat SSH)
- Backup otomatis database production
- Monitoring/alerting
