import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { Alternatif, Periode } from '../types';
import { CheckCircle, XCircle, Check } from 'lucide-react';

export const VerifikasiPage: React.FC = () => {
  const [alternatifList, setAlternatifList] = useState<Alternatif[]>([]);
  const [periodeList, setPeriodeList] = useState<Periode[]>([]);
  const [selectedPeriode, setSelectedPeriode] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Reject Modal State
  const [rejectModalAltId, setRejectModalAltId] = useState<number | null>(null);
  const [catatanDitolak, setCatatanDitolak] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      let query = '/alternatif?status=MENUNGGU&';
      if (selectedPeriode) query += `periodeId=${selectedPeriode}&`;

      const [aRes, pRes] = await Promise.all([apiRequest<Alternatif[]>(query), apiRequest<Periode[]>('/periode')]);
      setAlternatifList(aRes || []);
      setPeriodeList(pRes || []);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat daftar verifikasi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedPeriode]);

  const handleVerify = async (id: number, status: 'DISETUJUI' | 'DITOLAK', catatan?: string) => {
    setError('');
    setSuccess('');
    try {
      const catatanBersih = catatan?.trim();
      const payload = catatanBersih ? { status, catatan: catatanBersih } : { status };
      await apiRequest(`/alternatif/${id}/verifikasi`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setSuccess(`Alternatif berhasil ${status.toLowerCase()}`);
      setRejectModalAltId(null);
      setCatatanDitolak('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Gagal melakukan verifikasi');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Verifikasi Alternatif (Kaprodi)</h2>
          <p className="text-sm text-slate-500">Setujui atau tolak usulan alat & bahan praktikum yang masuk.</p>
        </div>
        <select
          value={selectedPeriode}
          onChange={(e) => setSelectedPeriode(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white"
        >
          <option value="">Semua Periode</option>
          {periodeList.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nama}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">{error}</div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center space-x-3">
          <Check className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Nama Barang</th>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Jenis & Qty</th>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Harga Satuan</th>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Alasan Pengusulan</th>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider text-right">Aksi Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white text-sm">
                {alternatifList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                      Tidak ada usulan barang yang menunggu verifikasi.
                    </td>
                  </tr>
                ) : (
                  alternatifList.map((alt) => (
                    <tr key={alt.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">{alt.namaBarang}</p>
                        <p className="text-xs text-slate-500">{alt.spesifikasi || '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-700">{alt.jenis}</span>
                        <p className="text-xs text-slate-500">
                          {alt.jumlah} {alt.satuan}
                        </p>
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-700">Rp {alt.hargaSatuan.toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4 text-slate-600 text-xs max-w-xs truncate">{alt.alasan}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleVerify(alt.id, 'DISETUJUI')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition inline-flex items-center space-x-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Setujui</span>
                        </button>
                        <button
                          onClick={() => setRejectModalAltId(alt.id)}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold transition inline-flex items-center space-x-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Tolak</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Alasan Penolakan */}
      {rejectModalAltId !== null && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Catatan Penolakan Usulan</h3>
            <p className="text-xs text-slate-500">Harap isi catatan penolakan agar pengusul mengetahui alasan penolakan barang.</p>
            <textarea
              rows={3}
              required
              value={catatanDitolak}
              onChange={(e) => setCatatanDitolak(e.target.value)}
              placeholder="Mis. Anggaran tidak mencukupi atau spesifikasi kurang relevan..."
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            />
            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalAltId(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleVerify(rejectModalAltId, 'DITOLAK', catatanDitolak)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold transition"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
