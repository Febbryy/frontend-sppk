import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { Periode, Alternatif, EksekusiSawItem } from '../types';
import { Calendar, Package, Calculator, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [periodeList, setPeriodeList] = useState<Periode[]>([]);
  const [alternatifList, setAlternatifList] = useState<Alternatif[]>([]);
  const [eksekusiList, setEksekusiList] = useState<EksekusiSawItem[]>([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [pRes, aRes, eRes] = await Promise.all([
          apiRequest<Periode[]>('/periode?limit=5'),
          apiRequest<Alternatif[]>('/alternatif?limit=5'),
          apiRequest<EksekusiSawItem[]>('/saw/eksekusi?limit=5'),
        ]);
        setPeriodeList(pRes || []);
        setAlternatifList(aRes || []);
        setEksekusiList(eRes || []);
      } catch (err) {
        console.error('Gagal memuat ringkasan dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <span className="ml-3 text-sm text-slate-500 font-medium">Memuat ringkasan dashboard...</span>
      </div>
    );
  }

  const activePeriode = periodeList.find((p) => p.status === 'BUKA') || periodeList[0];
  const menungguCount = alternatifList.filter((a) => a.status === 'MENUNGGU').length;
  const disetujuiCount = alternatifList.filter((a) => a.status === 'DISETUJUI').length;

  return (
    <div className="space-y-8">
      {/* Banner Sambutan */}
      <div className="bg-gradient-to-r from-indigo-900 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between">
        <div>
          <span className="bg-indigo-800 text-indigo-200 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-600">
            Sistem Pendukung Keputusan
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold mt-2">Selamat datang, {user?.nama}!</h2>
          <p className="text-indigo-200 text-sm mt-1 max-w-xl">
            Kelola prioritas pengadaan alat dan bahan praktikum laboratorium menggunakan metode kuantitatif TOPSIS dan SAW secara transparan.
          </p>
        </div>
        <div className="mt-6 sm:mt-0">
          <Link
            to="/perhitungan"
            className="inline-flex items-center space-x-2 bg-white text-indigo-900 hover:bg-indigo-50 font-semibold px-5 py-2.5 rounded-xl text-sm shadow-md transition"
          >
            <Calculator className="w-4 h-4" />
            <span>Mulai Hitung SPK</span>
          </Link>
        </div>
      </div>

      {/* Kartu Statistik Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Periode Aktif</p>
            <h3 className="text-lg font-bold text-slate-900 mt-1 truncate max-w-[180px]">
              {activePeriode ? activePeriode.nama : 'Belum Ada'}
            </h3>
            <span className="inline-block mt-2 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              {activePeriode?.status || 'TUTUP'}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Alternatif</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{alternatifList.length}</h3>
            <span className="inline-block mt-2 text-[11px] font-semibold text-slate-600">
              {menungguCount} Menunggu Verifikasi
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Disetujui Kaprodi</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{disetujuiCount}</h3>
            <span className="inline-block mt-2 text-[11px] font-semibold text-emerald-600">Siap Dinilai & Dihitung</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Eksekusi SPK</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{eksekusiList.length}</h3>
            <span className="inline-block mt-2 text-[11px] font-semibold text-indigo-600">TOPSIS & SAW Tercatat</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Calculator className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabel Ringkasan Alternatif & Eksekusi Terakhir */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alternatif Terbaru */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Alternatif Barang Terbaru</h3>
            <Link to="/alternatif" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">
              Lihat Semua →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {alternatifList.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">Belum ada alternatif barang yang diusulkan.</p>
            ) : (
              alternatifList.map((alt) => (
                <div key={alt.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{alt.namaBarang}</p>
                    <p className="text-xs text-slate-500">
                      {alt.jenis} • {alt.jumlah} {alt.satuan}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                      alt.status === 'DISETUJUI'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : alt.status === 'DITOLAK'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {alt.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Eksekusi SPK Terakhir */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Riwayat Perhitungan SPK</h3>
            <Link to="/perhitungan" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">
              Lihat Detail →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {eksekusiList.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">Belum ada riwayat perhitungan SPK yang dijalankan.</p>
            ) : (
              eksekusiList.map((ek) => (
                <div key={ek.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Periode: {ek.periode?.nama}</p>
                    <p className="text-xs text-slate-500 flex items-center mt-0.5">
                      <Clock className="w-3 h-3 mr-1" />
                      {new Date(ek.dijalankanPada).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-indigo-600">{ek.jumlahAlternatif} Alternatif</span>
                    <p className="text-[11px] text-slate-400">{ek.metode.join(', ')}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
