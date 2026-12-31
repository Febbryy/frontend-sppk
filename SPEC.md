# SPEC.md — Spesifikasi Arsitektur Frontend SPK Prioritas Pengadaan Alat & Bahan Praktikum

Dokumen ini mendefinisikan rancangan teknis, alur pengguna, struktur modul, manajemen state, penanganan error API, dan komponen antarmuka untuk proyek frontend **SPK Prioritas Pengadaan Alat & Bahan Praktikum Laboratorium** (`spk-frontend`).

---

## 1. Arsitektur & Prinsip Dasar Frontend

- **Framework & Tooling:** React 19 + Vite + TypeScript (strict mode) + React Router v7 + Tailwind CSS v4.
- **Base URL API:** Wajib diambil dari `import.meta.env.VITE_API_BASE_URL` (tanpa hardcode).
- **Manajemen Sesi & Auth:**
  - Token JWT disimpan di `localStorage` (key: `spk_token`) dan objek user di `spk_user`.
  - Interceptor `fetch` / wrapper API otomatis menyertakan header `Authorization: Bearer <token>`.
  - Penanganan error **401 (UNAUTHENTICATED)**: otomatis menghapus token dari `localStorage` dan meredirect ke halaman `/login`.
  - Penanganan error **422 (BUSINESS_RULE)**: menampilkan `error.message` dan `error.details` secara informatif kepada pengguna (misalnya validasi bobot total harus `1.00`, status periode tutup, dll.).
- **Unduh PDF:** Wajib menggunakan `fetch` + `Authorization: Bearer <token>` → `blob` (`URL.createObjectURL`), bukan `<a href>`.

---

## 2. Struktur Modul & Halaman (Routes)

Aplikasi dibagi berdasarkan role (`ADMIN`, `KEPALA_LAB`, `KAPRODI`) dengan layout yang responsif dan navigasi yang bersih.

| Path | Nama Halaman | Role yang Diizinkan | Deskripsi & Fitur |
|---|---|---|---|
| `/login` | Halaman Login | Publik | Form login email & password, tombol akun demo, validasi error kredensial. |
| `/dashboard` | Dashboard Utama | Semua (`ADMIN`, `KEPALA_LAB`, `KAPRODI`) | Ringkasan statistik (periode aktif, jumlah alternatif, status verifikasi, rekap eksekusi terakhir). |
| `/periode` | Manajemen Periode | `ADMIN` (View untuk semua) | Daftar periode pengadaan, buat periode baru, ubah status (Buka/Tutup), hapus periode. |
| `/kriteria` | Kriteria & Bobot | `ADMIN` (View untuk semua) | Tabel kriteria, pengaturan subkriteria (skor 1-5), dan form pengaturan bobot total `1.00` (max 4 desimal). |
| `/alternatif` | Daftar Barang / Alternatif | Semua (Input oleh `ADMIN` & `KEPALA_LAB`) | Tabel alternatif dengan filter (Periode, Status, Jenis Alat/Bahan, Search), tambah alternatif, edit, hapus. |
| `/alternatif/:id/penilaian` | Penilaian Alternatif | `ADMIN`, `KEPALA_LAB` | Form penilaian kriteria (pilihan subkriteria untuk kualitatif, otomatis untuk biaya & pengguna), catatan per kriteria. |
| `/verifikasi` | Verifikasi Alternatif | `KAPRODI` (`ADMIN` & `KEPALA_LAB` read-only/redirect) | Daftar barang menunggu verifikasi, aksi Setujui / Tolak (wajib isi catatan jika ditolak). |
| `/perhitungan` | Kalkulasi & Hasil SPK | `ADMIN`, `KEPALA_LAB`, `KAPRODI` | Eksekusi perhitungan TOPSIS & SAW, perbandingan hasil metode, tabel ranking, dan analisis sensitivitas (13 skenario). |
| `/laporan` | Laporan & Unduh PDF | `ADMIN`, `KEPALA_LAB`, `KAPRODI` | Riwayat eksekusi, pratinjau ranking, dan tombol unduh laporan PDF resmi via blob. |
| `/users` | Manajemen Pengguna | `ADMIN` | CRUD pengguna sistem, ubah role (`ADMIN`, `KEPALA_LAB`, `KAPRODI`), aktif/nonaktif, reset password. |
| `/profil` | Profil & Ubah Password | Semua | Informasi akun aktif, form ubah password lama ke baru. |

---

## 3. Komponen Utama & Desain UI (Anti-Slop Guidelines)

Sesuai aturan antislop UI & Code:
- **Palette & Warna:** Menggunakan warna netral profesional dengan satu aksen utama (biru institusi/emerald operasional), tanpa gradient ungu/biru generik yang berlebihan.
- **Rhythm & Spacing:** Variasi tata letak yang wajar, tanpa kartu bento grid repetitif atau animasi berlebihan (motion terbatas pada interaksi hover/focus).
- **State & Feedback:**
  - *Loading Skeletons* saat mengambil data dari API.
  - *Empty States* informatif yang menjelaskan alasan kosong dan tindakan selanjutnya.
  - *Error States* yang menampilkan detail kegagalan dari backend.
- **Aksesibilitas:** Label form yang jelas, fokus keyboard, dan target klik minimal 44px.

---

## 4. Rencana Implementasi Bertahap

1. **Setup & API Client:**
   - Membuat file konfigurasi API (`src/services/api.ts`) dengan wrapper `fetch` yang menangani token JWT, error handling 401/422, dan blob download.
   - Membuat TypeScript interfaces / types sesuai `API_CONTRACT.md` dan `BACKEND_SCHEMA.md`.
2. **Autentikasi & Context:**
   - Menyediakan `AuthContext` untuk menyimpan token, user, role, dan fungsi login/logout.
   - Membuat komponen Protected Route berdasarkan role.
3. **Layout & Navigasi:**
   - Membuat `MainLayout` dengan sidebar navigasi responsif, indikator role, menu profil, dan tombol logout.
4. **Halaman Fitur Inti:**
   - Halaman Login & Dashboard.
   - Manajemen Periode & Kriteria/Bobot.
   - Manajemen Alternatif, Penilaian, & Verifikasi Kaprodi.
   - Eksekusi TOPSIS & SAW, Tabel Hasil, Sensitivitas 13 Skenario, dan Ekspor PDF.
   - Manajemen User (Admin) & Profil Pengguna.
5. **Verifikasi Akhir:**
   - Memastikan tidak ada error TypeScript, build Vite berjalan sukses, dan seluruh kontrak API terpenuhi.

   ---

## 5. Kontrak Endpoint, Payload Kritis, & Tipe Data

Semua detail mengikuti `docs/API_CONTRACT.md` dan `docs/BACKEND_SCHEMA.md`.
- **Route tambahan:** `/` diarahkan ke `/dashboard` (bila login) atau `/login`; `/perhitungan/:id` menampilkan detail tabel proses perhitungan; route tak dikenal menampilkan halaman 404.
- **Format respons:** sukses `{ success: true, data, meta? }`; error `{ success: false, error: { code, message, details? } }`.
- **Umum:** paginasi `?page=1&limit=10` (maks `100`), tanggal `YYYY-MM-DD`, angka dikirim sebagai `number`, dan **semua `PATCH` menolak body kosong `{}`**.
- **Hidrasi sesi:** saat aplikasi dimuat dan `spk_token` tersedia, panggil `GET /auth/me` untuk memastikan token valid dan role/`aktif` terbaru.

| Modul | Endpoint & Method | Role Aksi | Catatan Payload / Respons Kritis |
|---|---|---|---|
| Auth | `POST /auth/login` | Publik | `{ email, password }` → `data.token`, `data.user` (**tanpa** `aktif`). |
| Auth | `GET /auth/me` | Semua | Mengembalikan `user` **dengan** `aktif`. |
| Auth | `PATCH /auth/password` | Semua | `{ passwordLama, passwordBaru }` (min 8). Salah/sama → `400 VALIDATION_ERROR` (`details[].field`: `passwordLama` / `passwordBaru`). |
| Dashboard | `GET /periode`, `/alternatif`, `/saw/eksekusi` | Semua | Tidak ada endpoint khusus `/dashboard`; ambil total dari `meta.total`. |
| Users | `GET /users`, `POST /users`, `GET/PATCH /users/:id`, `PATCH /users/:id/reset-password` | `ADMIN` | Filter `GET`: `role`, `aktif` (`"true"\|"false"`), `q`, paginasi. **Tidak ada `DELETE /users/:id`** (pakai `aktif: false`). Reset password pakai `{ passwordBaru }` (min 8). |
| Periode | `GET /periode`, `GET /periode/:id`, `POST /periode`, `PATCH/DELETE /periode/:id` | View semua; tulis `ADMIN` | Filter `status` (`BUKA\|TUTUP`). `tanggalSelesai >= tanggalMulai`. |
| Kriteria | `GET /kriteria`, `GET /kriteria/:id`, `POST /kriteria`, `PATCH/DELETE /kriteria/:id` | View semua; tulis `ADMIN` | `kode` huruf/angka auto-uppercase (`^[A-Z][A-Z0-9]{0,9}$`). `PATCH /kriteria/:id` **tidak menerima** `kode` atau `bobot`. |
| Bobot | `PUT /kriteria/bobot` | `ADMIN` | **Array langsung**: `[{ id, bobot }, ...]` (bukan objek pembungkus). Maks 4 desimal, total harus `1.00` (toleransi `0.0001`). |
| Subkriteria | `POST /kriteria/:id/subkriteria`, `PATCH/DELETE /subkriteria/:id` | `ADMIN` | `{ label, skor (1..5), batasMin?, batasMax?, keterangan? }`. |
| Alternatif | `GET /alternatif`, `GET /alternatif/:id`, `POST /alternatif`, `PATCH/DELETE /alternatif/:id` | View semua; tulis `ADMIN`/`KEPALA_LAB` | Filter: `periodeId`, `status`, `jenis`, `q`. `PATCH` **tidak boleh** mengubah `periodeId`, `pengusulId`, atau `status`. C5 & C6 diisi otomatis backend. |
| Verifikasi | `PATCH /alternatif/:id/verifikasi` | `KAPRODI` | `{ status: "DISETUJUI" \| "DITOLAK", catatan? }` (pakai `catatan`, bukan `catatanVerifikasi`; wajib non-empty saat `DITOLAK`). |
| Penilaian | `GET /alternatif/:id/penilaian`, `PUT /alternatif/:id/penilaian` | View semua; `PUT` `ADMIN`/`KEPALA_LAB` | Hanya bisa disimpan bila status barang `DISETUJUI`. Body: `{ penilaian: [{ kriteriaId, subkriteriaId, catatan? }] }` (`kriteriaId` unik, boleh simpan sebagian). Item `otomatis: true` wajib read-only. `catatan: null` menghapus catatan; omit mempertahankan. Tampilkan `kelengkapan.lengkap`. |
| Perhitungan | `POST /saw/hitung` | `ADMIN`/`KEPALA_LAB` | `{ periodeId, metode? }` (kosong = hitung TOPSIS & SAW sekaligus). `periodeId` tak ada → `400 VALIDATION_ERROR`. |
| Riwayat | `GET /saw/eksekusi`, `DELETE /saw/eksekusi/:id` | View semua; hapus `ADMIN` | Filter `GET`: `periodeId`, paginasi. |
| Detail | `GET /saw/eksekusi/:id` | Semua | `nilaiV` & `bobot` bertipe `number`. Tangani `topsis`, `saw`, `perbandingan` yang bisa `null`. Tampilkan langkah bernomor (`pembagi`, `solusiIdeal`, `skor`, `normalisasi`, `terbobot`/`kontribusi`, `kuadratSelisihPositif`/`Negatif`, `jarakPositif`/`Negatif`, `totalJarak`, `nilaiV`, `peringkat`) dan `dikecualikan[]` (`BELUM_DIVERIFIKASI`, `DITOLAK`, `PENILAIAN_BELUM_LENGKAP`). |
| Ranking | `GET /saw/eksekusi/:id/ranking?metode=` | Semua | Default `TOPSIS` bila ada, else `SAW`. `404` bila metode tak tersedia. |
| Sensitivitas | `GET /saw/eksekusi/:id/sensitivitas?metode=` | Semua | 13 skenario untuk 6 kriteria (`+20%`/`-20%` per kriteria + `Bobot sama rata`) + `ringkasan` (`peringkatSatuStabil`, `jumlahPeringkatSatuBerubah`, `peringkatTerbaik`/`peringkatTerburuk`). |
| PDF | `GET /laporan/eksekusi/:id/pdf?metode=` | Semua | Wajib `fetch` + header `Authorization: Bearer <token>` → `blob` (`URL.createObjectURL`). |

### Konvensi Tanda `selisihPeringkat` (Wajib Dibedakan di UI)
- `perbandingan[]` (`GET /saw/eksekusi/:id`): `peringkatSaw - peringkatTopsis` (**positif = lebih unggul di TOPSIS**).
- `sensitivitas.skenario[].ranking[]`: `peringkatDasar - peringkatBaru` (**positif = naik peringkat dibanding dasar**).

### Mapping Error HTTP
- `400` (`VALIDATION_ERROR`): tampilkan `error.details[].message` tepat di field `details[].field` (termasuk `passwordLama`, `passwordBaru`, dan `periodeId`).
- `401` (`UNAUTHENTICATED`): hapus `spk_token`/`spk_user` dan redirect ke `/login`.
- `403` (`FORBIDDEN`): tampilkan akses ditolak tanpa logout.
- `404` (`NOT_FOUND`): tampilkan pesan data/metode tidak ditemukan.
- `409` (`CONFLICT` / `DATA_DIPAKAI`): tampilkan pesan data duplikat atau masih dipakai.
- `422` (`BUSINESS_RULE`): tampilkan `error.message` dan sub-kode `error.details[0].code` (`PERIODE_TUTUP`, `STATUS_TIDAK_VALID`, `KRITERIA_OTOMATIS`, `SUBKRITERIA_TIDAK_SESUAI`, `BOBOT_TIDAK_VALID`, `ALTERNATIF_KURANG`).
- `429` (`TOO_MANY_REQUESTS`): tampilkan pesan tunggu beberapa saat sebelum mencoba login lagi.

### Detail Internal Belum Terkonfirmasi (Dicek Saat Tahap `coder`)
- Struktur internal objek `kelengkapan` (selain properti `lengkap: boolean`) dari `alternatif.service.ts`.
- Struktur internal objek `saw.minMax` dari `saw.core.ts`.
- Catatan dependensi: pastikan `react-router-dom` dan `@tailwindcss/vite` + `tailwindcss` terpasang di `package.json` sebelum menulis kode.
