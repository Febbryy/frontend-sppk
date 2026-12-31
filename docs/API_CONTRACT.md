# API Contract — SPK Prioritas Pengadaan Alat & Bahan Praktikum Laboratorium

Sumber terverifikasi: `package.json`, `.env.example`, `Readme.md`, `prisma/schema.prisma`, seluruh `src/schema/*.ts`, dan uji langsung `GET /` di server lokal.

---

## 1. Informasi Umum & Setup

- **Domain:** Sistem Penunjang Keputusan (SPK) prioritas pengadaan alat dan bahan praktikum laboratorium.
- **Metode:** **TOPSIS** (utama) dan **SAW** (pembanding), dihitung sekaligus dari data yang sama.
- **Stack Backend:** Node.js, **Express 5**, TypeScript (`tsx`), **PostgreSQL** (`pg`), **Prisma 7** (`@prisma/adapter-pg`), JWT, `bcryptjs`, **Zod v4**, `pdfmake`, `helmet`, `cors`, `express-rate-limit`.
- **Script Backend:** `npm run dev` (`tsx watch src/server.ts`), `npm run typecheck` (`tsc --noEmit`), `npm run db:seed` (`tsx src/seed/index.ts`).
- **Base URL:** `http://localhost:3000/api/v1` (simpan di frontend env `VITE_API_BASE_URL`).
- **Health Check:** `GET http://localhost:3000/api/v1/health` (`GET /` tidak ada dan mengembalikan `404`).
- **CORS:** diatur `CORS_ORIGIN` di `.env` backend (default `http://localhost:5173`, tanpa trailing slash).

---

## 2. Autentikasi, Role, & Akun Demo

- **Skema Auth:** Bearer Token JWT di header `Authorization: Bearer <token>`.
- **Endpoint publik:** hanya `GET /health` dan `POST /auth/login`.
- **Masa aktif token:** `8h`. Saat HTTP `401`, frontend wajib menghapus sesi/token dan mengarahkan ke halaman login.
- **Role:** `ADMIN` | `KEPALA_LAB` | `KAPRODI`.
- **Akun Demo (password semua akun: `Password123`):**
  - `ADMIN`: `admin@lab.test`
  - `KEPALA_LAB`: `kepala@lab.test`
  - `KAPRODI`: `kaprodi@lab.test`

---

## 3. Format Request, Response, & Error

- **Header:** `Content-Type: application/json` (angka dikirim sebagai `number`, bukan string).
- **Paginasi:** `?page=1&limit=10` (`limit` maksimal `100`).
- **Format tanggal:** `YYYY-MM-DD`.

### Respons Sukses
```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 }
}
```
*`meta` hanya hadir pada daftar berpaginasi.*

### Respons Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data tidak valid",
    "details": [{ "field": "email", "message": "Format email salah" }]
  }
}
```

| Status | `error.code` | Arti |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Isian tidak valid atau JSON rusak |
| 401 | `UNAUTHENTICATED` | Token tidak ada, salah, kedaluwarsa, atau login gagal |
| 403 | `FORBIDDEN` | Role tidak berhak |
| 404 | `NOT_FOUND` | Data atau rute tidak ada |
| 409 | `CONFLICT`, `DATA_DIPAKAI` | Data kembar, atau masih dipakai sehingga tidak bisa dihapus |
| 422 | `BUSINESS_RULE` | Aturan bisnis dilanggar; sub-kode di `error.details[0].code` (mis. `PERIODE_TUTUP`, `STATUS_TIDAK_VALID`, `BOBOT_TIDAK_VALID`, `ALTERNATIF_KURANG`) |
| 429 | `TOO_MANY_REQUESTS` | Terlalu banyak percobaan login |

---

## 4. Endpoint & Skema Validasi Zod Asli

Semua path relatif terhadap `http://localhost:3000/api/v1`.
Catatan umum: semua endpoint `PATCH` menolak objek kosong `{}` ("Minimal satu field harus diubah").

### A. Kesehatan Server & Autentikasi
| Method | Path | Role | Body / Query |
|---|---|---|---|
| `GET` | `/health` | Publik | — |
| `POST` | `/auth/login` | Publik | `{ "email": "string (email)", "password": "string (min 1)" }` → mengembalikan `data.token` *(detail `data.user` perlu dicek dari `auth.service.ts`)* |
| `GET` | `/auth/me` | Semua | — |
| `PATCH` | `/auth/password` | Semua | `{ "passwordLama": "string (min 1)", "passwordBaru": "string (min 8)" }` |

### B. Manajemen User (`user.schema.ts`)
| Method | Path | Role | Body / Query |
|---|---|---|---|
| `GET` | `/users` | `ADMIN` | Query: `page?`, `limit?`, `role?` (`ADMIN`\|`KEPALA_LAB`\|`KAPRODI`), `aktif?` (`"true"`\|`"false"`), `q?` |
| `POST` | `/users` | `ADMIN` | `{ "nama": "string", "email": "string (email, auto-lowercase)", "password": "string (min 8)", "role": "ADMIN\|KEPALA_LAB\|KAPRODI" }` |
| `GET` | `/users/:id` | `ADMIN` | — |
| `PATCH` | `/users/:id` | `ADMIN` | Partial dari `{ "nama", "email", "role", "aktif": boolean }` |
| `PATCH` | `/users/:id/reset-password` | `ADMIN` | `{ "passwordBaru": "string (min 8)" }` |

### C. Periode Pengadaan (`periode.schema.ts`)
| Method | Path | Role | Body / Query |
|---|---|---|---|
| `GET` | `/periode` | Semua | Query: `page?`, `limit?`, `status?` (`BUKA`\|`TUTUP`) |
| `GET` | `/periode/:id` | Semua | — |
| `POST` | `/periode` | `ADMIN` | `{ "nama": "string", "tanggalMulai": "YYYY-MM-DD", "tanggalSelesai": "YYYY-MM-DD (>= tanggalMulai)", "status?": "BUKA\|TUTUP (default BUKA)" }` |
| `PATCH` | `/periode/:id` | `ADMIN` | Partial dari `{ "nama", "tanggalMulai", "tanggalSelesai", "status" }` |
| `DELETE` | `/periode/:id` | `ADMIN` | — |

### D. Kriteria, Bobot, & Subkriteria (`kriteria.schema.ts`)
Aturan `bobot`: `number` antara `0` dan `1`, maksimal **4 angka di belakang koma**.

| Method | Path | Role | Body / Query |
|---|---|---|---|
| `GET` | `/kriteria` | Semua | — (kriteria beserta subkriteria) |
| `GET` | `/kriteria/:id` | Semua | — |
| `POST` | `/kriteria` | `ADMIN` | `{ "kode": "regex ^[A-Z][A-Z0-9]{0,9}$ (auto-uppercase, mis. C7)", "nama": "string", "atribut": "BENEFIT\|COST", "sumberNilai?": "PILIHAN\|BIAYA\|PENGGUNA (default PILIHAN)", "bobot?": "number 0..1 (default 0)", "urutan?": "int >= 1" }` |
| `PATCH` | `/kriteria/:id` | `ADMIN` | Partial dari `{ "nama", "atribut", "sumberNilai", "urutan" }` (**tidak bisa** mengubah `kode` atau `bobot`) |
| `DELETE` | `/kriteria/:id` | `ADMIN` | — |
| `PUT` | `/kriteria/bobot` | `ADMIN` | **Array langsung** (bukan objek): `[{ "id": 1, "bobot": 0.25 }, ...]` (min 1 item; total bobot harus `1.00`) |
| `POST` | `/kriteria/:id/subkriteria` | `ADMIN` | `{ "label": "string", "skor": "int 1..5", "batasMin?": "number >= 0 \| null", "batasMax?": "number >= 0 \| null", "keterangan?": "string \| null" }` |
| `PATCH` | `/subkriteria/:id` | `ADMIN` | Partial dari field `buatSubkriteria` |
| `DELETE` | `/subkriteria/:id` | `ADMIN` | — |

### E. Alternatif, Verifikasi, & Penilaian (`alternatif.schema.ts`)
| Method | Path | Role | Body / Query |
|---|---|---|---|
| `GET` | `/alternatif` | Semua | Query: `page?`, `limit?`, `periodeId?` (int >= 1), `status?` (`MENUNGGU`\|`DISETUJUI`\|`DITOLAK`), `jenis?` (`ALAT`\|`BAHAN`), `q?` |
| `GET` | `/alternatif/:id` | Semua | — |
| `POST` | `/alternatif` | `ADMIN`, `KEPALA_LAB` | `{ "periodeId": "int >= 1", "pengusulId?": "int >= 1", "namaBarang": "string", "jenis": "ALAT\|BAHAN", "spesifikasi?": "string \| null", "jumlah": "int >= 1", "satuan": "string", "hargaSatuan": "number 0..999999999999", "jumlahPengguna": "int >= 0", "alasan": "string" }` *(nilai C5 & C6 diisi otomatis oleh backend)* |
| `PATCH` | `/alternatif/:id` | `ADMIN`, `KEPALA_LAB` | Partial dari field barang (`namaBarang`, `jenis`, `spesifikasi`, `jumlah`, `satuan`, `hargaSatuan`, `jumlahPengguna`, `alasan`; **tidak bisa** mengubah `periodeId`, `pengusulId`, atau `status`) |
| `DELETE` | `/alternatif/:id` | `ADMIN`, `KEPALA_LAB` | — |
| `PATCH` | `/alternatif/:id/verifikasi` | `KAPRODI` | `{ "status": "DISETUJUI\|DITOLAK", "catatan?": "string (WAJIB non-empty jika DITOLAK)" }` |
| `GET` | `/alternatif/:id/penilaian` | Semua | — *(memuat `kelengkapan.lengkap`; struktur lengkap perlu dicek dari `penilaian.service.ts`)* |
| `PUT` | `/alternatif/:id/penilaian` | `ADMIN`, `KEPALA_LAB` | `{ "penilaian": [{ "kriteriaId": "int >= 1", "subkriteriaId": "int >= 1", "catatan?": "string \| null" }] }` (min 1 item, `kriteriaId` unik) |

### F. Perhitungan TOPSIS & SAW, Sensitivitas, & Laporan PDF (`saw.schema.ts`)
Awalan `/perhitungan/...` adalah alias yang sama dengan `/saw/...`.

| Method | Path | Role | Body / Query |
|---|---|---|---|
| `POST` | `/saw/hitung` | `ADMIN`, `KEPALA_LAB` | `{ "periodeId": "int >= 1", "metode?": "SAW\|TOPSIS (kosong = hitung keduanya)" }` |
| `GET` | `/saw/eksekusi` | `ADMIN`, `KEPALA_LAB`, `KAPRODI` | Query: `page?`, `limit?`, `periodeId?` (int >= 1) |
| `GET` | `/saw/eksekusi/:id` | `ADMIN`, `KEPALA_LAB`, `KAPRODI` | — (detail lengkap semua tabel proses) |
| `GET` | `/saw/eksekusi/:id/ranking` | `ADMIN`, `KEPALA_LAB`, `KAPRODI` | Query: `metode?` (`SAW`\|`TOPSIS`) |
| `GET` | `/saw/eksekusi/:id/sensitivitas` | `ADMIN`, `KEPALA_LAB`, `KAPRODI` | Query: `metode?` (`SAW`\|`TOPSIS`) — 13 skenario sensitivitas |
| `DELETE` | `/saw/eksekusi/:id` | `ADMIN` | — |
| `GET` | `/laporan/eksekusi/:id/pdf` | `ADMIN`, `KEPALA_LAB`, `KAPRODI` | Query: `metode?` (`SAW`\|`TOPSIS`) — **wajib `fetch` + Bearer token → `blob`**, bukan `<a href>` |

```ts
const res = await fetch(`${VITE_API_BASE_URL}/laporan/eksekusi/${id}/pdf?metode=TOPSIS`, { headers: { Authorization: `Bearer ${token}` },
});
if (!res.ok) throw new Error('Gagal mengunduh PDF');
const url = URL.createObjectURL(await res.blob());
window.open(url);
```

---

## 5. Struktur JSON Respons Terverifikasi (`src/service/`)

Catatan serialisasi: semua `nilaiV` dan `bobot` pada respons `/saw/*` sudah bertipe `number` (dikonversi dari `Decimal` di backend).

### A. Autentikasi (`auth.service.ts`)
- **`POST /auth/login`** → `data`:
```ts
{
  token: string;
  user: {
    id: number;
    nama: string;
    email: string;
    role: "ADMIN" | "KEPALA_LAB" | "KAPRODI";
  };
}
```
*Error `401`: `"Email atau password salah"` atau `"Akun Anda sudah dinonaktifkan. Hubungi admin"`.*

- **`GET /auth/me`** → `data`:
```ts
{
  id: number;
  nama: string;
  email: string;
  role: "ADMIN" | "KEPALA_LAB" | "KAPRODI";
  aktif: boolean;
}
```

- **`PATCH /auth/password`**: validasi password lama salah (`details[0].field = "passwordLama"`) atau sama dengan password baru (`details[0].field = "passwordBaru"`) mengembalikan `400 VALIDATION_ERROR`.

### B. Penilaian (`penilaian.service.ts`)
- **`GET /alternatif/:id/penilaian`** dan **`PUT /alternatif/:id/penilaian`** → `data`:
```ts
{
  alternatifId: number;
  status: "MENUNGGU" | "DISETUJUI" | "DITOLAK";
  kelengkapan: { lengkap: boolean; [key: string]: unknown }; // struktur lengkap dari alternatif.service.ts
  penilaian: Array<{
    kriteria: {
      id: number;
      kode: string;
      nama: string;
      atribut: "BENEFIT" | "COST";
      sumberNilai: "PILIHAN" | "BIAYA" | "PENGGUNA";
    };
    otomatis: boolean; // true untuk BIAYA/PENGGUNA (read-only di form)
    terisi: boolean;
    subkriteria: { id: number; label: string; skor: number } | null;
    skor: number | null;
    catatan: string | null;
    dinilaiOleh: { id: number; nama: string } | null;
  }>;
}
```
*Sub-kode `422 BUSINESS_RULE` pada `PUT`: `STATUS_TIDAK_VALID`, `KRITERIA_OTOMATIS`, `SUBKRITERIA_TIDAK_SESUAI`.*
*Catatan `PUT`: boleh menyimpan sebagian kriteria; `catatan: null` menghapus catatan, field `catatan` yang tidak dikirim tidak diubah.*

### C. Riwayat Perhitungan (`GET /saw/eksekusi`)
Berpaginasi (`data` + `meta`). Setiap item `data[]`:
```ts
{
  id: number;
  periodeId: number;
  periode: { id: number; nama: string };
  dijalankanPada: string; // ISO DateTime
  dijalankanOleh: { id: number; nama: string };
  metode: Array<"TOPSIS" | "SAW">;
  jumlahAlternatif: number;
  jumlahDikecualikan: number;
  peringkatSatu: {
    topsis: { alternatifId: number; namaBarang: string; nilaiV: number } | null;
    saw: { alternatifId: number; namaBarang: string; nilaiV: number } | null;
  };
}
```

### D. Detail & Hasil Hitung (`POST /saw/hitung` & `GET /saw/eksekusi/:id`)
`POST /saw/hitung` menerima `{ periodeId, metode? }` (tanpa `metode`, menghitung TOPSIS + SAW sekaligus).
Sub-kode error: `400 VALIDATION_ERROR` (`periodeId` tidak ditemukan), `422 BUSINESS_RULE` (`BOBOT_TIDAK_VALID`, `ALTERNATIF_KURANG`).

`data`:
```ts
{
  id: number;
  periodeId: number;
  periode: { id: number; nama: string };
  dijalankanPada: string;
  dijalankanOleh: { id: number; nama: string };
  metode: Array<"TOPSIS" | "SAW">;
  kriteria: Array<{
    kode: string;
    nama: string;
    atribut: "BENEFIT" | "COST";
    bobot: number;
  }>;
  dikecualikan: Array<{
    alternatifId: number;
    namaBarang: string;
    alasan: "BELUM_DIVERIFIKASI" | "DITOLAK" | "PENILAIAN_BELUM_LENGKAP";
  }>;
  topsis: null | {
    pembagi: Record<string, number>;
    solusiIdeal: {
      positif: Record<string, number>;
      negatif: Record<string, number>;
    };
    hasil: Array<{
      peringkat: number;
      alternatifId: number;
      namaBarang: string;
      skor: Record<string, number>;
      normalisasi: Record<string, number>;
      terbobot: Record<string, number>;
      kuadratSelisihPositif: Record<string, number>;
      kuadratSelisihNegatif: Record<string, number>;
      jarakPositif: number;
      jarakNegatif: number;
      totalJarak: number;
      nilaiV: number;
    }>;
  };
  saw: null | {
    minMax: Record<string, unknown>; // struktur persis lihat saw.core.ts
    hasil: Array<{
      peringkat: number;
      alternatifId: number;
      namaBarang: string;
      skor: Record<string, number>;
      normalisasi: Record<string, number>;
      kontribusi: Record<string, number>;
      nilaiV: number;
    }>;
  };
  perbandingan: null | Array<{
    alternatifId: number;
    namaBarang: string;
    peringkatTopsis: number;
    nilaiTopsis: number;
    peringkatSaw: number;
    nilaiSaw: number;
    selisihPeringkat: number; // peringkatSaw - peringkatTopsis (positif = lebih baik di TOPSIS)
  }>;
}
```

### E. Ranking Ringkas (`GET /saw/eksekusi/:id/ranking?metode=`)
Default `metode`: `TOPSIS` bila tersedia, selain itu `SAW`. Mengembalikan `404` jika metode tidak tersedia di eksekusi tersebut.
```ts
{
  eksekusiId: number;
  metode: "TOPSIS" | "SAW";
  periode: { id: number; nama: string };
  dijalankanPada: string;
  ranking: Array<{
    peringkat: number;
    alternatifId: number;
    namaBarang: string;
    nilaiV: number;
  }>;
}
```

### F. Uji Sensitivitas (`GET /saw/eksekusi/:id/sensitivitas?metode=`)
Dihitung *on-the-fly* dari snapshot (tidak disimpan di DB). Skenario: `kode +20%`, `kode -20%` per kriteria, ditambah `"Bobot sama rata"` (total `2 * jumlahKriteria + 1` = 13 skenario untuk 6 kriteria).
```ts
{
  eksekusiId: number;
  metode: "TOPSIS" | "SAW";
  dasar: Array<{
    alternatifId: number;
    namaBarang: string;
    peringkat: number;
    nilaiV: number;
  }>;
  skenario: Array<{
    skenario: string;
    bobot: Record<string, number>; // dibulatkan 4 desimal
    ranking: Array<{
      alternatifId: number;
      namaBarang: string;
      peringkat: number;
      nilaiV: number;
      selisihPeringkat: number; // peringkatDasar - peringkatBaru (positif = naik peringkat)
    }>;
    peringkatSatuBerubah: boolean;
  }>;
  ringkasan: {
    jumlahSkenario: number;
    jumlahPeringkatSatuBerubah: number;
    peringkatSatuStabil: boolean;
    alternatif: Array<{
      alternatifId: number;
      namaBarang: string;
      peringkatDasar: number;
      peringkatTerbaik: number;
      peringkatTerburuk: number;
    }>;
  };
}
```

## 6. Model Data Prisma (`prisma/schema.prisma`)

- **Enum:** `Role` (`ADMIN`, `KEPALA_LAB`, `KAPRODI`), `StatusPeriode` (`BUKA`, `TUTUP`), `Atribut` (`BENEFIT`, `COST`), `SumberNilai` (`PILIHAN`, `BIAYA`, `PENGGUNA`), `JenisBarang` (`ALAT`, `BAHAN`), `Metode` (`SAW`, `TOPSIS`), `StatusAlternatif` (`MENUNGGU`, `DISETUJUI`, `DITOLAK`).
- **User (`users`):** `id`, `nama`, `email`, `passwordHash` *(server-only)*, `role`, `aktif`, `createdAt`, `updatedAt`.
- **Periode (`periode`):** `id`, `nama`, `tanggalMulai`, `tanggalSelesai`, `status`, `createdAt`, `updatedAt`.
- **Kriteria (`kriteria`):** `id`, `kode`, `nama`, `atribut`, `bobot` (`Decimal(5,4)`), `sumberNilai`, `urutan`, `createdAt`, `updatedAt`.
- **Subkriteria (`subkriteria`):** `id`, `kriteriaId`, `label`, `skor` (`1..5`), `batasMin?`, `batasMax?`, `keterangan?`, `createdAt`, `updatedAt`.
- **Alternatif (`alternatif`):** `id`, `periodeId`, `pengusulId`, `namaBarang`, `jenis`, `spesifikasi?`, `jumlah`, `satuan`, `hargaSatuan`, `jumlahPengguna`, `alasan`, `status`, `verifikatorId?`, `diverifikasiPada?`, `catatanVerifikasi?`, `createdAt`, `updatedAt`.
- **Penilaian (`penilaian`):** `id`, `alternatifId`, `kriteriaId`, `subkriteriaId`, `dinilaiOleh?`, `catatan?`, `createdAt`, `updatedAt`.
- **EksekusiSaw (`eksekusi_saw`):** `id`, `periodeId`, `dijalankanOleh`, `dijalankanPada`, `kriteriaSnapshot`, `minMax`, `alternatifDikecualikan`, `detailTopsis?`, `createdAt`, `updatedAt`.
- **HasilSaw (`hasil_saw`):** `id`, `eksekusiId`, `alternatifId`, `namaBarang`, `skor`, `normalisasi`, `kontribusi`, `nilaiV` (`Decimal(8,6)`), `peringkat`, `metode`, `detail?`, `createdAt`, `updatedAt`.