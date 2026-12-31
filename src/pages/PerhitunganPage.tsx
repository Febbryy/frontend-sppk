import React, { useEffect, useState } from 'react';
import { apiRequest, apiDownloadPdf } from '../services/api';
import type { Periode, EksekusiSawItem, EksekusiDetail, SensitivitasResponse } from '../types';
import { Play, FileText, Trash2, CheckCircle } from 'lucide-react';

export const PerhitunganPage: React.FC = () => {
  const [periodeList, setPeriodeList] = useState<Periode[]>([]);
  const [selectedPeriodeId, setSelectedPeriodeId] = useState<number>(0);
  const [eksekusiList, setEksekusiList] = useState<EksekusiSawItem[]>([]);
  const [activeEksekusiId, setActiveEksekusiId] = useState<number | null>(null);
  const [detailEksekusi, setDetailEksekusi] = useState<EksekusiDetail | null>(null);

  const [activeTab, setActiveTab] = useState<'tabel' | 'ranking' | 'sensitivitas'>('tabel');
  const [selectedMetodePdf, setSelectedMetodePdf] = useState<'TOPSIS' | 'SAW'>('TOPSIS');

  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Sensitivitas data state
  const [sensitivitasData, setSensitivitasData] = useState<SensitivitasResponse | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, eRes] = await Promise.all([
        apiRequest<Periode[]>('/periode'),
        apiRequest<EksekusiSawItem[]>('/saw/eksekusi'),
      ]);
      setPeriodeList(pRes || []);
      setEksekusiList(eRes || []);
      if (pRes && pRes.length > 0) {
        setSelectedPeriodeId(pRes[0].id);
      }
      if (eRes && eRes.length > 0) {
        setActiveEksekusiId(eRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data perhitungan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeEksekusiId) {
      fetchDetail(activeEksekusiId);
    }
  }, [activeEksekusiId]);

  const fetchDetail = async (id: number) => {
    try {
      const res = await apiRequest<EksekusiDetail>(`/saw/eksekusi/${id}`);
      setDetailEksekusi(res);
      // Fetch sensitivitas
      const sRes = await apiRequest<SensitivitasResponse>(`/saw/eksekusi/${id}/sensitivitas?metode=TOPSIS`);
      setSensitivitasData(sRes);
    } catch (err: any) {
      console.error('Gagal memuat detail eksekusi', err);
    }
  };

  const handleHitung = async () => {
    if (!selectedPeriodeId) return;
    setError('');
    setSuccess('');
    setCalculating(true);
    try {
      await apiRequest('/saw/hitung', {
        method: 'POST',
        body: JSON.stringify({ periodeId: Number(selectedPeriodeId) }),
      });
      setSuccess('Perhitungan TOPSIS & SAW berhasil dijalankan!');
      const eRes = await apiRequest<EksekusiSawItem[]>('/saw/eksekusi');
      setEksekusiList(eRes || []);
      if (eRes && eRes.length > 0) {
        setActiveEksekusiId(eRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Gagal menjalankan perhitungan SPK');
    } finally {
      setCalculating(false);
    }
  };

  const handleDeleteEksekusi = async (id: number) => {
    if (!confirm('Hapus riwayat eksekusi ini?')) return;
    try {
      await apiRequest(`/saw/eksekusi/${id}`, { method: 'DELETE' });
      setSuccess('Riwayat eksekusi berhasil dihapus');
      const eRes = await apiRequest<EksekusiSawItem[]>('/saw/eksekusi');
      setEksekusiList(eRes || []);
      if (eRes && eRes.length > 0) {
        setActiveEksekusiId(eRes[0].id);
      } else {
        setActiveEksekusiId(null);
        setDetailEksekusi(null);
      }
    } catch (err: any) {
      setError(err.message || 'Gagal menghapus eksekusi');
    }
  };

  const handleDownloadPdf = async () => {
    if (!activeEksekusiId) return;
    try {
      await apiDownloadPdf(`/laporan/eksekusi/${activeEksekusiId}/pdf`, selectedMetodePdf);
    } catch (err: any) {
      setError(err.message || 'Gagal mengunduh PDF');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Perhitungan SPK (TOPSIS & SAW)</h2>
          <p className="text-sm text-slate-500">Jalankan dan analisis hasil perhitungan metode TOPSIS dan SAW secara simultan.</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedPeriodeId}
            onChange={(e) => setSelectedPeriodeId(Number(e.target.value))}
            className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white font-semibold"
          >
            {periodeList.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama}
              </option>
            ))}
          </select>
          <button
            onClick={handleHitung}
            disabled={calculating}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition shadow-sm disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{calculating ? 'Menghitung...' : 'Jalankan Hitung'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">{error}</div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center space-x-3">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Riwayat Eksekusi Selector */}
      {eksekusiList.length > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center space-x-3 overflow-x-auto">
          <span className="text-xs font-bold text-slate-500 uppercase shrink-0">Pilih Eksekusi:</span>
          {eksekusiList.map((ek) => (
            <button
              key={ek.id}
              onClick={() => setActiveEksekusiId(ek.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition flex items-center space-x-2 ${
                activeEksekusiId === ek.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>{ek.periode?.nama} ({new Date(ek.dijalankanPada).toLocaleDateString()})</span>
            </button>
          ))}
        </div>
      )}

      {/* Detail Hasil Eksekusi */}
      {detailEksekusi ? (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab('tabel')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  activeTab === 'tabel' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Tabel Perhitungan Lengkap
              </button>
              <button
                onClick={() => setActiveTab('ranking')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  activeTab === 'ranking' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Ranking & Perbandingan
              </button>
              <button
                onClick={() => setActiveTab('sensitivitas')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  activeTab === 'sensitivitas' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Uji Sensitivitas (13 Skenario)
              </button>
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <select
                value={selectedMetodePdf}
                onChange={(e) => setSelectedMetodePdf(e.target.value as 'TOPSIS' | 'SAW')}
                className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold bg-white"
              >
                <option value="TOPSIS">Metode TOPSIS</option>
                <option value="SAW">Metode SAW</option>
              </select>
              <button
                onClick={handleDownloadPdf}
                className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition shadow-sm"
              >
                <FileText className="w-4 h-4" />
                <span>Unduh PDF Resmi</span>
              </button>
              <button
                onClick={() => handleDeleteEksekusi(detailEksekusi.id)}
                className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition"
                title="Hapus Eksekusi"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* TAB 1: Tabel Perhitungan Lengkap */}
          {activeTab === 'tabel' && (
            <div className="space-y-6">
              {/* TOPSIS Hasil */}
              {detailEksekusi.topsis && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden p-6 space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Hasil Perhitungan TOPSIS</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-4 py-3 font-bold text-slate-600">Peringkat</th>
                          <th className="px-4 py-3 font-bold text-slate-600">Nama Barang</th>
                          <th className="px-4 py-3 font-bold text-slate-600">Jarak Positif (D+)</th>
                          <th className="px-4 py-3 font-bold text-slate-600">Jarak Negatif (D-)</th>
                          <th className="px-4 py-3 font-bold text-slate-600">Nilai Preferensi (V)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {detailEksekusi.topsis.hasil.map((h) => (
                          <tr key={h.alternatifId} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-bold text-indigo-600">{h.peringkat}</td>
                            <td className="px-4 py-3 font-semibold text-slate-800">{h.namaBarang}</td>
                            <td className="px-4 py-3 font-mono text-slate-600">{h.jarakPositif.toFixed(4)}</td>
                            <td className="px-4 py-3 font-mono text-slate-600">{h.jarakNegatif.toFixed(4)}</td>
                            <td className="px-4 py-3 font-mono font-bold text-slate-900">{h.nilaiV.toFixed(6)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SAW Hasil */}
              {detailEksekusi.saw && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden p-6 space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Hasil Perhitungan SAW</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-4 py-3 font-bold text-slate-600">Peringkat</th>
                          <th className="px-4 py-3 font-bold text-slate-600">Nama Barang</th>
                          <th className="px-4 py-3 font-bold text-slate-600">Nilai Akhir (V)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {detailEksekusi.saw.hasil.map((h) => (
                          <tr key={h.alternatifId} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-bold text-indigo-600">{h.peringkat}</td>
                            <td className="px-4 py-3 font-semibold text-slate-800">{h.namaBarang}</td>
                            <td className="px-4 py-3 font-mono font-bold text-slate-900">{h.nilaiV.toFixed(6)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Ranking & Perbandingan */}
          {activeTab === 'ranking' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden p-6 space-y-6">
              <h3 className="text-base font-bold text-slate-900">Matriks Perbandingan TOPSIS vs SAW</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 font-bold text-slate-600">Nama Barang</th>
                      <th className="px-4 py-3 font-bold text-slate-600">Peringkat TOPSIS</th>
                      <th className="px-4 py-3 font-bold text-slate-600">Nilai TOPSIS</th>
                      <th className="px-4 py-3 font-bold text-slate-600">Peringkat SAW</th>
                      <th className="px-4 py-3 font-bold text-slate-600">Nilai SAW</th>
                      <th className="px-4 py-3 font-bold text-slate-600">Selisih Peringkat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {detailEksekusi.perbandingan &&
                      detailEksekusi.perbandingan.map((p) => (
                        <tr key={p.alternatifId} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-semibold text-slate-800">{p.namaBarang}</td>
                          <td className="px-4 py-3 font-bold text-indigo-600">{p.peringkatTopsis}</td>
                          <td className="px-4 py-3 font-mono">{p.nilaiTopsis.toFixed(4)}</td>
                          <td className="px-4 py-3 font-bold text-purple-600">{p.peringkatSaw}</td>
                          <td className="px-4 py-3 font-mono">{p.nilaiSaw.toFixed(4)}</td>
                          <td className="px-4 py-3 font-semibold text-slate-700">{p.selisihPeringkat}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Sensitivitas */}
          {activeTab === 'sensitivitas' && sensitivitasData && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden p-6 space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">Uji Sensitivitas (13 Skenario)</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Ringkasan: Peringkat 1 Stabil = <span className="font-semibold text-slate-800">{sensitivitasData.ringkasan.peringkatSatuStabil ? 'Ya' : 'Tidak'}</span>
                </p>
              </div>
              <div className="space-y-4">
                {sensitivitasData.skenario.map((sk, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800">{sk.skenario}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${sk.peringkatSatuBerubah ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {sk.peringkatSatuBerubah ? 'Peringkat 1 Berubah' : 'Peringkat 1 Tetap'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
          Belum ada eksekusi perhitungan aktif. Klik tombol <span className="font-semibold text-indigo-600">Jalankan Hitung</span> di atas.
        </div>
      )}
    </div>
  );
};
