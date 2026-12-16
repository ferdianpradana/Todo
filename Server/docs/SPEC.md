# SPEC — Todo App Backend

> Dokumen ini adalah **sumber kebenaran** fitur backend. Kalau mau nambah/ubah fitur,
> edit file ini dulu, lalu minta Claude: "implementasikan perubahan di docs/SPEC.md".

## 1. Konsep

- User membuat **Project** (mis. "Skripsi", "Kerjaan", "Rumah").
- **Todo** bisa berada di dalam sebuah Project, **atau tanpa Project** (disebut **Inbox**).
- Todo bisa dipindah antar Project, atau dikeluarkan ke Inbox (`projectId: null`).
- Setiap user login pakai JWT dan **hanya bisa melihat/mengubah datanya sendiri**.

## 2. Data Model

### User
| Field | Tipe | Catatan |
|---|---|---|
| id | uuid | PK |
| email | string | unique, lowercase |
| passwordHash | string | bcrypt, tidak pernah dikirim ke client |
| name | string? | |
| createdAt, updatedAt | datetime | |

### Project
| Field | Tipe | Catatan |
|---|---|---|
| id | uuid | PK |
| name | string | wajib, 1–100 karakter |
| description | string? | maks 500 karakter |
| color | string? | hex, mis. `#ff8800` |
| userId | uuid | FK → User |
| createdAt, updatedAt | datetime | |

### Todo
| Field | Tipe | Catatan |
|---|---|---|
| id | uuid | PK |
| title | string | wajib, 1–200 karakter |
| description | string? | maks 2000 karakter |
| isDone | boolean | default `false` |
| dueDate | datetime? | ISO 8601 |
| priority | enum | `LOW` / `MEDIUM` / `HIGH`, default `MEDIUM` |
| userId | uuid | FK → User |
| projectId | uuid? | FK → Project, **null = Inbox** |
| createdAt, updatedAt | datetime | |

## 3. Aturan Bisnis

1. Hapus Project → semua Todo di dalamnya **ikut terhapus** (cascade).
2. Akses ke Project/Todo milik user lain → **404 Not Found** (bukan 403, supaya tidak bocor info).
3. Saat membuat/memindah Todo ke `projectId` tertentu, project itu harus milik user yang sama (kalau tidak → 404).
4. Email unik; register dengan email yang sudah dipakai → **409 Conflict**.
5. Password minimal 8 karakter.

## 4. Endpoint

Base URL: **`/api/v1`** (lihat bagian 6 soal versioning). Semua endpoint selain `register`,
`login`, dan `health` butuh header `Authorization: Bearer <token>`.

### Health (tanpa versi)
| Method | Path | Response |
|---|---|---|
| GET | `/api/health` | `200 { status: "ok", env: "development", version: "0.1.0" }` |

### Dokumentasi interaktif (Swagger)
| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/docs` | Swagger UI — coba semua endpoint dari browser |
| GET | `/api/docs.json` | OpenAPI 3.1 spec (bisa di-import ke Postman) |

Aktif di development, test, dan staging; **mati di production**.

> Path di tabel bawah relatif terhadap `/api/v1`, mis. `/auth/login` = `/api/v1/auth/login`.

### Auth
| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/auth/register` | `{ email, password, name? }` | `201 { user, token }` |
| POST | `/auth/login` | `{ email, password }` | `200 { user, token }` |
| GET | `/auth/me` | – | `200 { user }` |

### Projects
| Method | Path | Body / Query | Response |
|---|---|---|---|
| GET | `/projects` | – | `200 [project + _count.todos + doneCount]` (`doneCount` = todo selesai, untuk progress) |
| POST | `/projects` | `{ name, description?, color? }` | `201 project` |
| GET | `/projects/:id` | – | `200 project + todos` |
| PATCH | `/projects/:id` | sebagian field project | `200 project` |
| DELETE | `/projects/:id` | – | `204` |
| GET | `/projects/:id/todos` | `?isDone=true\|false` | `200 [todo]` |

### Todos
| Method | Path | Body / Query | Response |
|---|---|---|---|
| GET | `/todos` | `?projectId=<uuid>` / `?inbox=true` / `?isDone=true\|false` | `200 [todo]` |
| POST | `/todos` | `{ title, description?, dueDate?, priority?, projectId? }` | `201 todo` |
| GET | `/todos/:id` | – | `200 todo` |
| PATCH | `/todos/:id` | sebagian field todo, `projectId: null` = pindah ke Inbox | `200 todo` |
| DELETE | `/todos/:id` | – | `204` |
| PATCH | `/todos/:id/toggle` | – | `200 todo` (isDone dibalik) |

Urutan default list todo: belum selesai dulu, lalu `createdAt` terbaru.

## 5. Format Response

Sukses: langsung data JSON (object atau array).

Error:
```json
{
  "error": {
    "message": "Validation failed",
    "details": [{ "path": "title", "message": "Required" }]
  }
}
```

| Status | Kapan |
|---|---|
| 400 | body/query/params tidak valid |
| 401 | token tidak ada / tidak valid / login gagal |
| 404 | data tidak ditemukan atau bukan milik user |
| 409 | email sudah terdaftar |
| 500 | error tak terduga |

Di `production`, pesan error 500 tidak pernah membocorkan detail internal.

## 6. Environment & Versioning

### Environment (`APP_ENV`)
| APP_ENV | File env | Database | Catatan |
|---|---|---|---|
| `development` | `.env` | `todo_app` (lokal) | `npm run dev` → port 3000 |
| `test` | `.env` + override | `todo_app_test` | otomatis saat `npm test` |
| `staging` | **hanya** `.env.staging` | `todo_app_staging` (lokal, nanti ganti ke server staging) | `npm run dev:staging` / `start:staging` → port 3001, data dummy |
| `production` | **hanya** `.env.production` | DB production | data asli user |

- Staging/production **tidak** fallback ke `.env` → tidak mungkin nyasar ke DB dev.
- Env var yang di-set langsung di hosting selalu menang atas isi file.
- Di staging/production `CORS_ORIGIN` wajib domain spesifik (tidak boleh `*`).
- Tiap environment wajib punya `JWT_SECRET` dan database **berbeda**.
- Template: `.env.example`, `.env.staging.example`, `.env.production.example`.

### Versioning
- **Versi API** ada di URL: `/api/v1`. Perubahan yang **merusak** kontrak (hapus/rename field,
  ubah arti response) → buat `/api/v2` di `src/routes/v2.ts`, `v1` tetap jalan sampai client pindah.
  Penambahan yang tidak merusak (field/endpoint baru) cukup di `v1`.
- **Versi aplikasi** (semver) ada di `package.json` → tampil di `/api/health`.
  Naikkan dengan `npm run version:patch` (bugfix) / `version:minor` (fitur baru) / `version:major` (breaking).

### Alur rilis
1. Develop & test lokal → `npm test`
2. Naikkan versi (`npm run version:minor`), catat perubahan
3. Deploy ke staging: `npm run build` → `npm run db:deploy:staging` → `npm run start:staging`
4. Cek `/api/health` staging menampilkan versi baru, uji manual
5. Deploy ke production dengan langkah sama (`db:deploy:production`, `start:production`)

## 7. Belum Dikerjakan (ide ke depan)

- Refresh token / logout
- Pagination & search todo
- Subtask / label / reminder
- Urutan manual (drag & drop) project & todo
