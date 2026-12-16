# SPEC — Todo App Client (UI)

> Sumber kebenaran untuk frontend. Mau ubah tampilan/fitur → edit file ini dulu, lalu minta
> Claude: "implementasikan perubahan di Client/docs/SPEC.md".
> Kontrak API ada di `../Server/docs/SPEC.md` dan Swagger `http://localhost:3000/api/docs`.

## 1. Tujuan & Alur Utama

Web app untuk mencatat **apa saja yang masih kurang di tiap project**.

Alurnya **project dulu**:
1. User buat project, mis. **"Onlimo"**.
2. Masuk ke project Onlimo.
3. Tulis todo = hal-hal yang masih kurang ("Halaman checkout belum ada", "Logo belum final", ...).
4. Centang kalau sudah beres. Progress project terlihat dari halaman depan.

Todo yang belum punya project tetap bisa dicatat di **"Tanpa project"** (= Inbox di backend),
lalu dipindah ke project nanti. Semua data diambil langsung dari backend (`/api/v1`), tanpa data dummy.

## 2. Halaman & Route

| Route | Halaman | Akses |
|---|---|---|
| `/login` | Form login (email, password) | publik, kalau sudah login → `/projects` |
| `/register` | Form daftar (nama opsional, email, password min 8) | publik |
| `/projects` | **Halaman depan**: daftar project + progress, link ke "Tanpa project" | butuh login |
| `/projects/:id` | **Isi project**: daftar yang masih kurang + yang sudah selesai | butuh login |
| `/inbox` | Tanpa project: todo yang belum masuk project mana pun | butuh login |
| `/` dan route lain | redirect ke `/projects` | |

Belum login / token kadaluarsa (401) → token dihapus, redirect `/login`.

## 3. Layout

Halaman depan `/projects`:
```
┌──────────────┬────────────────────────────────────────────┐
│ Todo         │  Project                    [Project baru] │
│              │                                            │
│ ▸ Project    │  ● Onlimo                         5 kurang │
│              │    Marketplace sewa mobil                  │
│ ● Onlimo   5 │    ▓▓▓▓▓▓░░░░░░░░  3 dari 8 selesai        │
│ ● Skripsi  2 │  ──────────────────────────────────────    │
│ +Project baru│  ● Skripsi                        2 kurang │
│              │    ▓▓▓▓▓▓▓▓▓▓░░░░  6 dari 8 selesai        │
│ Tanpa project│  ──────────────────────────────────────    │
│            1 │  Tanpa project · 1 todo                  › │
│ user@x.com   │                                            │
│ Keluar       │                                            │
└──────────────┴────────────────────────────────────────────┘
```

Isi project `/projects/:id`:
```
  ‹ Project
  ● Onlimo                                    [Ubah] [Hapus]
  Marketplace sewa mobil
  ▓▓▓▓▓▓░░░░░░░░  3 dari 8 selesai

  ┌───────────────────────────────────────────────────────┐
  │ + Apa yang masih kurang di Onlimo?            [Enter] │
  └───────────────────────────────────────────────────────┘
  MASIH KURANG · 5
  ○ Halaman checkout belum ada               Tinggi  Besok
  ○ Logo belum final
  ...
  ▸ Sudah selesai · 3          (klik untuk buka/tutup)
```

- **Sidebar** (±240px): nama app, link "Project" (halaman depan), daftar project (titik warna +
  jumlah yang **masih kurang**), tombol "Project baru", "Tanpa project" (+ jumlah), email + Keluar.
- **Mobile (< 768px)**: sidebar jadi drawer, dibuka lewat tombol menu di header.

## 4. Fitur

### Auth
- Login / register → simpan token di `localStorage` (`todo.token`) → masuk `/projects`.
- Error dari server ditampilkan di atas form (mis. "Email sudah terdaftar"), error per field di bawah input.

### Halaman depan (daftar project)
- Tiap project: titik warna, nama, deskripsi (1 baris), jumlah yang masih kurang,
  progress bar + "X dari Y selesai". Klik → masuk project.
- Project tanpa todo: "Belum ada todo".
- Semua beres (Y > 0, kurang = 0): label "Beres" warna aksen.
- Baris terakhir: "Tanpa project · N todo" → `/inbox`.
- Belum ada project sama sekali: kalimat ajakan + tombol "Buat project pertama".

### Project
- Buat project: dialog berisi nama (wajib), deskripsi, pilihan warna (8 warna preset).
  Setelah dibuat → langsung masuk ke project itu, kursor di input "Apa yang masih kurang…".
- Ubah project: dialog yang sama, dari tombol "Ubah" di header project.
- Hapus project: konfirmasi dulu — tulis jelas "N todo di dalamnya ikut terhapus". Setelah hapus → `/projects`.

### Todo (isi project)
- **Quick-add**: input di atas list, placeholder "Apa yang masih kurang di <nama project>?",
  Enter = simpan ke project itu. Di "Tanpa project" placeholder "Tambah todo…".
- **Dua bagian**: "Masih kurang" (belum selesai) di atas, "Sudah selesai" di bawah — tertutup
  secara default, bisa dibuka.
- **Toggle selesai**: klik lingkaran → langsung pindah bagian (optimistic), rollback kalau gagal.
- **Edit**: klik judul todo → dialog edit: judul, catatan, deadline, prioritas,
  pindah project (select berisi "Tanpa project" + semua project), tombol Hapus.
- Urutan dari server (terbaru dulu).
- Prioritas hanya ditampilkan kalau `HIGH` ("Tinggi") atau `LOW` ("Rendah"); `MEDIUM` tidak diberi label.
- Deadline tampil relatif kalau dekat ("Hari ini", "Besok", "Kemarin"), selain itu "12 Des".
  Lewat deadline & belum selesai → warna merah.

### State kosong & loading
- Kosong: satu kalimat biasa, mis. "Belum ada yang kurang. Tulis di atas." — tanpa ilustrasi.
- Loading: skeleton baris abu-abu, bukan spinner besar di tengah layar.
- Error jaringan: pesan singkat + tombol "Coba lagi".

## 5. Desain — aturan "antislop"

Tujuan: terlihat seperti alat kerja yang dibuat dengan sengaja, bukan template AI generik.

**Jangan:**
- Gradient ungu/biru, glassmorphism, blur background, glow, bayangan tebal.
- Emoji sebagai ikon atau dekorasi ("✨", "🚀", "📝").
- Hero section, tagline marketing, kartu besar di tengah layar untuk hal sederhana.
- Copy generik: "Boost your productivity", "Welcome back! 👋", "Let's get started".
- Semua elemen rounded-2xl, semua tombol berwarna, ikon di setiap label.
- Animasi yang tidak membantu (bounce, fade-in setiap baris).

**Lakukan:**
- Palet netral hangat (stone) + **satu** warna aksen: hijau tua `#2f6f4f` (dipakai untuk
  tombol utama, centang selesai, item aktif). Warna lain hanya dari warna project & status (merah = lewat deadline / hapus).
- Font sistem (`system-ui`), ukuran dasar 14–15px, hierarki lewat ukuran & berat, bukan warna.
- Radius kecil (4–6px), border tipis 1px sebagai pemisah, hampir tanpa bayangan
  (dialog boleh bayangan halus).
- Ikon garis (lucide) hanya di tempat yang butuh: menu, tambah, centang, hapus.
- Copy Bahasa Indonesia yang langsung dan spesifik: "Tambah todo", "Hapus project", "Keluar".
- Dark mode mengikuti sistem (`prefers-color-scheme`), semua warna lewat CSS variable.
- Aksesibel: semua aksi bisa pakai keyboard, focus ring terlihat, kontras teks ≥ 4.5:1,
  checkbox punya label untuk screen reader.

## 6. Environment

| Mode | Command | API |
|---|---|---|
| development | `npm run dev` | `http://localhost:3000/api/v1` |
| staging | `npm run dev:staging` | `http://localhost:3001/api/v1` |

URL API dari `VITE_API_URL` (`.env.development`, `.env.staging`). Client jalan di port 5173
(sudah diizinkan di `CORS_ORIGIN` backend staging).

## 7. Belum Dikerjakan (ide ke depan)

- Drag & drop urutan todo
- Pencarian todo
- Shortcut keyboard global (mis. `n` = todo baru)
- Halaman profil / ganti password
