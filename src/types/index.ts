export interface User {
  id: number;
  nama: string;
  email: string;
  role: 'ADMIN' | 'KEPALA_LAB' | 'KAPRODI';
  aktif?: boolean;
}

export interface ApiErrorDetail {
  field?: string;
  code?: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  error?: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export interface Periode {
  id: number;
  nama: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  status: 'BUKA' | 'TUTUP';
  createdAt: string;
  updatedAt: string;
}

export interface Subkriteria {
  id: number;
  kriteriaId: number;
  label: string;
  skor: number;
  batasMin?: number | null;
  batasMax?: number | null;
  keterangan?: string | null;
}

export interface Kriteria {
  id: number;
  kode: string;
  nama: string;
  atribut: 'BENEFIT' | 'COST';
  bobot: number;
  sumberNilai: 'PILIHAN' | 'BIAYA' | 'PENGGUNA';
  urutan: number;
  subkriteria?: Subkriteria[];
}

export interface Alternatif {
  id: number;
  periodeId: number;
  periode?: { id: number; nama: string };
  pengusulId: number;
  pengusul?: { id: number; nama: string };
  namaBarang: string;
  jenis: 'ALAT' | 'BAHAN';
  spesifikasi?: string | null;
  jumlah: number;
  satuan: string;
  hargaSatuan: number;
  jumlahPengguna: number;
  alasan: string;
  status: 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK';
  verifikatorId?: number | null;
  verifikator?: { id: number; nama: string } | null;
  diverifikasiPada?: string | null;
  catatanVerifikasi?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PenilaianItemDetail {
  kriteria: {
    id: number;
    kode: string;
    nama: string;
    atribut: 'BENEFIT' | 'COST';
    sumberNilai: 'PILIHAN' | 'BIAYA' | 'PENGGUNA';
  };
  otomatis: boolean;
  terisi: boolean;
  subkriteria: { id: number; label: string; skor: number } | null;
  skor: number | null;
  catatan: string | null;
  dinilaiOleh: { id: number; nama: string } | null;
}

export interface PenilaianDetailResponse {
  alternatifId: number;
  status: 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK';
  kelengkapan: { lengkap: boolean; [key: string]: unknown };
  penilaian: PenilaianItemDetail[];
}

export interface EksekusiSawItem {
  id: number;
  periodeId: number;
  periode: { id: number; nama: string };
  dijalankanPada: string;
  dijalankanOleh: { id: number; nama: string };
  metode: Array<'TOPSIS' | 'SAW'>;
  jumlahAlternatif: number;
  jumlahDikecualikan: number;
  peringkatSatu: {
    topsis: { alternatifId: number; namaBarang: string; nilaiV: number } | null;
    saw: { alternatifId: number; namaBarang: string; nilaiV: number } | null;
  };
}

export interface EksekusiDetail {
  id: number;
  periodeId: number;
  periode: { id: number; nama: string };
  dijalankanPada: string;
  dijalankanOleh: { id: number; nama: string };
  metode: Array<'TOPSIS' | 'SAW'>;
  kriteria: Array<{
    kode: string;
    nama: string;
    atribut: 'BENEFIT' | 'COST';
    bobot: number;
  }>;
  dikecualikan: Array<{
    alternatifId: number;
    namaBarang: string;
    alasan: 'BELUM_DIVERIFIKASI' | 'DITOLAK' | 'PENILAIAN_BELUM_LENGKAP';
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
    minMax: Record<string, unknown>;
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
    selisihPeringkat: number;
  }>;
}

export interface RankingResponse {
  eksekusiId: number;
  metode: 'TOPSIS' | 'SAW';
  periode: { id: number; nama: string };
  dijalankanPada: string;
  ranking: Array<{
    peringkat: number;
    alternatifId: number;
    namaBarang: string;
    nilaiV: number;
  }>;
}

export interface SensitivitasResponse {
  eksekusiId: number;
  metode: 'TOPSIS' | 'SAW';
  dasar: Array<{
    alternatifId: number;
    namaBarang: string;
    peringkat: number;
    nilaiV: number;
  }>;
  skenario: Array<{
    skenario: string;
    bobot: Record<string, number>;
    ranking: Array<{
      alternatifId: number;
      namaBarang: string;
      peringkat: number;
      nilaiV: number;
      selisihPeringkat: number;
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
