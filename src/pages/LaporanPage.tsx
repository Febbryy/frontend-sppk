import React, { useEffect, useState } from 'react';
import { apiRequest, apiDownloadPdf } from '../services/api';
import type { EksekusiSawItem } from '../types';
import { Download } from 'lucide-react';

export const LaporanPage: React.FC = () => {
  const [eksekusiList, setEksekusiList] = useState<EksekusiSawItem[]>([]);
  const [selectedEksekusiId, setSelectedEksekusiId] = useState<number | null>(null);
  const [metode, setMetode] = useState<'TOPSIS' | 'SAW'>('TOPSIS');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEksekusi = async () => {
    try {
      setLoading(true);
      const res = await apiRequest<EksekusiSawItem[]>('/saw/eksekusi');
      setEksekusiList(res || []);
      if (res && res.length > 0) {
        setSelectedEksekusiId(res[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Gagal memuat riwayat eksekusi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEksekusi();
  }, []);

  const handleDownload = async () => {
    if (!selectedEksekusiId) return;
    setError('');
    try {
      await apiDownloadPdf(`/laporan/eksekusi/${selectedEksekusiId}/pdf`, metode);
    } catch (err: any) {
      setError(err.message || 'Gagal mengunduh laporan PDF');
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
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Laporan Resmi & Unduh PDF</h2>
        <p className="text-sm text-slate-500">Unduh laporan resmi hasil perhitungan SPK dalam format dokumen PDF.</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">{error}</div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            Pilih Riwayat Eksekusi Perhitungan
          </label>
          <select
            value={selectedEksekusiId || ''}
            onChange={(e) => setSelectedEksekusiId(Number(e.target.value))}
            className="w-full px-3.5 py-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white font-semibold"
          >
            {eksekusiList.map((ek) => (
              <option key={ek.id} value={ek.id}>
                {ek.periode?.nama} — Dijalankan pada {new Date(ek.dijalankanPada).toLocaleString('id-ID')} ({ek.jumlahAlternatif} Alternatif)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Pilih Metode SPK</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setMetode('TOPSIS')}
              className={`p-4 rounded-xl border text-left font-semibold text-sm transition ${
                metode === 'TOPSIS' ? 'bg-indigo-50 border-indigo-600 text-indigo-900 shadow-2xs' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <p className="font-bold">TOPSIS (Utama)</p>
              <p className="text-xs text-slate-500 font-normal mt-1">Metode jarak solusi ideal positif & negatif.</p>
            </button>
            <button
              type="button"
              onClick={() => setMetode('SAW')}
              className={`p-4 rounded-xl border text-left font-semibold text-sm transition ${
                metode === 'SAW' ? 'bg-indigo-50 border-indigo-600 text-indigo-900 shadow-2xs' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <p className="font-bold">SAW (Pembanding)</p>
              <p className="text-xs text-slate-500 font-normal mt-1">Simple Additive Weighting.</p>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t flex justify-end">
          <button
            onClick={handleDownload}
            disabled={!selectedEksekusiId}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold text-sm transition shadow-sm disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Laporan PDF ({metode})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
