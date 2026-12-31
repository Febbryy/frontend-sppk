# DESIGN.md — Spesifikasi Desain Visual & UI/UX SPK Prioritas Pengadaan Alat & Bahan Praktikum

Dokumen ini mendefinisikan panduan arsitektur visual, sistem tata letak, komponen interaktif, dan pola aksesibilitas untuk frontend **SPK Prioritas Pengadaan Alat & Bahan Praktikum Laboratorium** (`spk-frontend`), dirancang selaras dengan `SPEC.md`, `docs/API_CONTRACT.md`, dan standar *anti-slop* UI/UX.

---

## 1. Prinsip & Sistem Desain Visual

### 1.1 Palet Warna & Identitas Institusi
Aplikasi dirancang menggunakan palet warna netral profesional yang mencerminkan lingkungan laboratorium akademik/riset, menghindari gradien ungu/biru generik atau estetika main-main.
- **Warna Utama (Brand / Primary):** Deep Slate / Navy Profesional (`#1E293B` untuk teks utama dan header, `#0F172A` untuk elemen gelap).
- **Aksentuasi (Accent / Action):** Deep Emerald / Laboratory Teal (`#059669` / `#10B981` untuk tombol utama, indikator sukses, dan status disetujui).
- **Warna Netral (Surface & Background):** Off-white bersih (`#F8FAFC` untuk latar belakang halaman, `#FFFFFF` untuk kartu dan kontainer).
- **Warna Status & Indikator:**
  - *Sukses / Disetujui:* Emerald (`bg-emerald-50 text-emerald-700 border-emerald-200`)
  - *Peringatan / Menunggu:* Amber / Warm Yellow (`bg-amber-50 text-amber-700 border-amber-200`)
  - *Bahaya / Ditolak / Hapus:* Rose / Red (`bg-rose-50 text-rose-700 border-rose-200`)
  - *Informasi / Netral:* Blue / Slate (`bg-slate-100 text-slate-700 border-slate-200`)

### 1.2 Tipografi & Angka
- **Font Utama:** Inter / System Sans-Serif (`font-sans`).
- **Angka & Tabel Finansial/Peringkat:** Wajib menggunakan kelas tabular `tabular-nums` pada seluruh tabel nilai, harga satuan, bobot, dan skor TOPSIS/SAW agar perataan vertikal akurat.
- **Skala Ukuran Teks:**
  - H1: `text-2xl font-bold tracking-tight text-slate-900`
  - H2: `text-xl font-semibold text-slate-900`
  - H3: `text-lg font-medium text-slate-800`
  - Body: `text-sm text-slate-600`
  - Caption / Helper: `text-xs text-slate-500`

### 1.3 Kontras & Aksesibilitas (WCAG AA)
- Rasio kontras teks minimum 4.5:1 untuk teks normal dan 3:1 untuk teks besar.
- Fokus interaktif menggunakan ring fokus ringkas (`focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2`).
- Target klik minimal berukuran `44px` (`min-h-[44px] min-w-[44px]` untuk tombol dan kontrol sentuh di perangkat mobile).

---

## 2. Layout, Shell Aplikasi, & Navigasi

### 2.1 Struktur Shell (Desktop & Mobile)
- **Desktop (md+):** Layout dua kolom dengan *Sidebar* tetap di kiri (`w-64 bg-slate-900 text-slate-300 flex flex-col`) dan area konten utama di kanan (`flex-1 bg-slate-50 min-h-screen overflow-y-auto`).
- **Mobile (< md):** Sidebar tersembunyi dengan tombol *Hamburger* di bilah atas (`Navbar` responsif). Saat dibuka, sidebar muncul sebagai *Off-canvas Drawer* lengkap dengan tombol tutup dan tirai latar belakang gelap (`backdrop`).
- **Header Atas (Top Bar):** Menampilkan judul halaman dinamis, indikator role pengguna aktif (`ADMIN`, `KEPALA_LAB`, `KAPRODI`), informasi nama pengguna, serta tombol navigasi cepat ke `/profil` dan aksi Keluar (Logout).

### 2.2 Pemetaan Menu Berdasarkan Role
| Menu | Path | ADMIN | KEPALA_LAB | KAPRODI |
|---|---|---|---|---|
| Dashboard | `/dashboard` | Ya | Ya | Ya |
| Periode Pengadaan | `/periode` | **CRUD** (View) | Read-only | Read-only |
| Kriteria & Bobot | `/kriteria` | **CRUD & Bobot** | Read-only | Read-only |
| Daftar Alternatif | `/alternatif` | **CRUD & Input** | **CRUD & Input** | Read-only |
| Verifikasi Barang | `/verifikasi` | Read-only | Read-only | **Aksi Setujui/Tolak** |
| Kalkulasi & Hasil SPK | `/perhitungan` | **Hitung & Lihat** | **Hitung & Lihat** | Lihat & Unduh PDF |
| Laporan & Ekspor | `/laporan` | Ya | Ya | Ya |
| Manajemen Pengguna | `/users` | **CRUD & Admin** | - | - |
| Profil Akun | `/profil` | Ya | Ya | Ya |

---

## 3. Komponen Inti & Sistem Desain

### 3.1 Tombol & Kontrol
- **Primary Button:** `bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors duration-150`
- **Secondary / Outline Button:** `bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium px-4 py-2 rounded-lg shadow-sm transition-colors duration-150`
- **Destructive Button (Hapus / Tolak):** `bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors duration-150`

### 3.2 Form, Input, & Validasi
- **Input Teks / Angka:** `w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500`
- **Select / Dropdown:** Menggunakan styling konsisten dengan input, dilengkapi panah kustom.
- **Pesan Error Per Field:** Ditampilkan tepat di bawah input dengan warna teks merah (`text-xs text-rose-600 font-medium mt-1`) saat backend mengembalikan `400 VALIDATION_ERROR` pada field spesifik (misalnya `passwordLama`, `periodeId`).

### 3.3 Tabel Data Profesional
- Wrapper tabel dengan *horizontal scroll* (`overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm`).
- Header tabel: `bg-slate-100 text-slate-700 font-semibold text-xs uppercase tracking-wider px-4 py-3`.
- Baris tabel: `border-b border-slate-100 hover:bg-slate-50/80 transition-colors text-sm text-slate-700`.
- Sel angka menggunakan `tabular-nums text-right`.

### 3.4 Modal, Drawer, & Konfirmasi Destruktif
- Modal konfirmasi hapus / tolak wajib menampilkan latar belakang buram (`bg-slate-900/50 backdrop-blur-sm`).
- Kontainer modal: `bg-white rounded-2xl shadow-xl max-w-md w-full p-6 mx-4 animate-in fade-in zoom-in-95 duration-200`.
- Tombol aksi ditempatkan secara jelas di bagian bawah (Aksi sekunder di kiri, aksi destruktif/konfirmasi utama di kanan).

### 3.5 Feedback (Toast & Alert Banner)
- **Toast Notifikasi:** Muncul di pojok kanan atas (`fixed top-4 right-4 z-50 max-w-sm w-full bg-white border border-slate-200 shadow-lg rounded-xl p-4 flex items-start gap-3`).
- **Alert Banner Error / Sukses:** Kontainer dengan ikon yang jelas dan tombol tutup opsional.

---

## 4. Pola Tampilan Per Halaman (Route UI)

1. **`/login`:**
   - Kartu terpusat di tengah layar dengan latar belakang gradien halus bernuansa institusi.
   - Tombol akses cepat demo accounts (*Admin*, *Kepala Lab*, *Kaprodi*) untuk mempermudah pengujian.
2. **`/dashboard`:**
   - Baris kartu metrik ringkasan (Periode Aktif, Total Alternatif, Menunggu Verifikasi, Eksekusi Terakhir).
   - Tabel ringkasan ranking teratas dari eksekusi terakhir.
3. **`/periode`:**
   - Tabel periode dengan badge status (`BUKA` warna hijau, `TUTUP` warna abu-abu).
   - Tombol "Tambah Periode" dan aksi ubah status langsung.
4. **`/kriteria`:**
   - Tabel kriteria, atribut (Benefit/Cost), sumber nilai, dan bobot (dengan validasi total `1.00`).
   - Tabel subkriteria bertingkat (skor 1 sampai 5 beserta batas min/max).
5. **`/alternatif`:**
   - Filter bar lengkap (Dropdown Periode, Dropdown Status, Dropdown Jenis Alat/Bahan, Search bar nama barang).
   - Tombol tambah alternatif baru (hanya untuk `ADMIN` & `KEPALA_LAB`).
   - Aksi edit, hapus, dan tombol navigasi cepat ke halaman **Penilaian**.
6. **`/alternatif/:id/penilaian`:**
   - Menampilkan detail barang dan status kelengkapan.
   - Daftar kriteria: kriteria kualitatif menampilkan pilihan subkriteria (skor 1-5), kriteria otomatis (harga satuan & jumlah pengguna) ditampilkan sebagai read-only dengan nilai riwayat barang.
   - Tombol simpan penilaian sebagian atau penuh.
7. **`/verifikasi`:**
   - Khusus `KAPRODI`. Tabel alternatif berstatus `MENUNGGU`.
   - Tombol "Setujui" dan "Tolak" (membuka modal untuk mengisi catatan wajib saat ditolak).
8. **`/perhitungan`:**
   - Tombol "Jalankan Perhitungan TOPSIS & SAW" untuk periode aktif.
   - Riwayat eksekusi dengan tabel perbandingan metode (menampilkan kolom selisih peringkat dan nilai V dengan `tabular-nums`).
   - Detail langkah perhitungan bernomor (normalisasi, terbobot, jarak positif/negatif, dll.).
   - Tombol uji sensitivitas 13 skenario dan tombol unduh PDF resmi via blob.
9. **`/laporan`:**
   - Pusat unduh laporan resmi berformat PDF untuk setiap hasil eksekusi perhitungan.
10. **`/users`:**
    - Khusus `ADMIN`. Tabel pengguna sistem, tombol tambah user, ubah role, aktifkan/nonaktifkan akun, dan reset password.
11. **`/profil`:**
    - Informasi detail akun login dan form ubah password (dengan validasi error per field untuk `passwordLama` dan `passwordBaru`).

---

## 5. State, Aksesibilitas, & Skenario Edge-Case

- **Loading State:** Menggunakan skeleton baris tabel dan kontainer kartu berdenyut halus (`animate-pulse bg-slate-200 rounded`) alih-alih spinner statis yang membosankan.
- **Empty State:** Ditempatkan di tengah kontainer tabel/kartu dengan ilustrasi garis bersih, penjelasan mengapa data kosong, dan tombol aksi langsung (misalnya "Tambah Alternatif Baru" atau "Buat Periode").
- **Error State (API 422 & 400):** Pesan kesalahan bisnis atau validasi field spesifik langsung ditampilkan di bawah input atau pada banner notifikasi, mencegah kebingungan pengguna.
- **Responsivitas Ekstrem:** Seluruh tabel menggunakan *horizontal scroll* pada layar ponsel, dan menu navigasi beradaptasi secara mulus antara sidebar desktop dan drawer mobile.
