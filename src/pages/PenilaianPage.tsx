import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { Alternatif, Kriteria } from '../types';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Check } from 'lucide-react';

export const PenilaianPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [alternatif, setAlternatif] = useState<Alternatif | null>(null);
  const [kriteriaList, setKriteriaList] = useState<Kriteria[]>([]);
  const [penilaianMap, setPenilaianMap] = useState<Record<number, { subkriteriaId: number; catatan: string }>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [altRes, critRes, penRes] = await Promise.all([
        apiRequest<Alternatif>(`/alternatif/${id}`),
        apiRequest<Kriteria[]>('/kriteria'),
        apiRequest<any>(`/alternatif/${id}/penilaian`),
      ]);
      setAlternatif(altRes);
      setKriteriaList(critRes || []);

      // Inisialisasi map dari penRes.penilaian
      const initialMap: Record<number, { subkriteriaId: number; catatan: string }> = {};
      if (penRes && penRes.penilaian) {
        penRes.penilaian.forEach((p: any) => {
          if (p.subkriteria) {
            initialMap[p.kriteria.id] = {
              subkriteriaId: p.subkriteria.id,
              catatan: p.catatan || '',
            };
          }
        });
      }
      setPenilaianMap(initialMap);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat form penilaian');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const handleSubChange = (kriteriaId: number, subId: number) => {
    setPenilaianMap((prev) => ({
      ...prev,
      [kriteriaId]: {
        subkriteriaId: subId,
        catatan: prev[kriteriaId]?.catatan || '',
      },
    }));
  };

  const handleCatatanChange = (kriteriaId: number, val: string) => {
    setPenilaianMap((prev) => ({
      ...prev,
      [kriteriaId]: {
        subkriteriaId: prev[kriteriaId]?.subkriteriaId || 0,
        catatan: val,
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const manualIds = new Set(
      kriteriaList.filter((k) => k.sumberNilai === 'PILIHAN').map((k) => k.id)
    );

    const penilaianArray = Object.entries(penilaianMap)
      .filter(([kId, val]) => manualIds.has(Number(kId)) && val.subkriteriaId > 0)
      .map(([kId, val]) => ({
        kriteriaId: Number(kId),
        subkriteriaId: val.subkriteriaId,
        catatan: val.catatan.trim() || null,
      }));

    if (penilaianArray.length === 0) {
      setError('Pilih minimal satu subkriteria pada kriteria penilaian manual.');
      return;
    }

      await apiRequest(`/alternatif/${id}/penilaian`, {
        method: 'PUT',
        body: JSON.stringify({ penilaian: penilaianArray }),
      });
      setSuccess('Penilaian kriteria berhasil disimpan');
      setTimeout(() => navigate('/alternatif'), 1500);
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan penilaian');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const isDihujui = alternatif?.status === 'DISETUJUI';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/alternatif')}
          className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Alternatif</span>
        </button>
        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full border ${
            alternatif?.status === 'DISETUJUI'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}
        >
          Status: {alternatif?.status}
        </span>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <h2 className="text-xl font-bold text-slate-900">Penilaian Kriteria: {alternatif?.namaBarang}</h2>
        <p className="text-sm text-slate-500">
          Jenis: <span className="font-semibold text-slate-700">{alternatif?.jenis}</span> • Jumlah: {alternatif?.jumlah}{' '}
          {alternatif?.satuan} • Harga: Rp {alternatif?.hargaSatuan.toLocaleString('id-ID')}
        </p>
      </div>

      {!isDihujui && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Barang belum disetujui Kaprodi</p>
            <p className="text-xs mt-0.5">Penilaian hanya dapat disimpan setelah alternatif diverifikasi dan disetujui oleh Kaprodi.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">{error}</div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center space-x-3">
          <Check className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden divide-y divide-slate-100">
          {kriteriaList.map((k) => {
            const isOtomatis = k.sumberNilai !== 'PILIHAN';
            return (
              <div key={k.id} className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded">{k.kode}</span>
                    <h3 className="text-sm font-bold text-slate-900">{k.nama}</h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {k.atribut} • {k.sumberNilai} {isOtomatis && '(Otomatis)'}
                  </span>
                </div>

                {isOtomatis ? (
                  <p className="text-xs text-slate-500 italic bg-slate-50 p-3 rounded-xl">
                    Nilai untuk kriteria ini dihitung otomatis oleh sistem berdasarkan {k.sumberNilai.toLowerCase()} barang (harga/pengguna).
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {k.subkriteria &&
                        k.subkriteria.map((sub) => {
                          const isSelected = penilaianMap[k.id]?.subkriteriaId === sub.id;
                          return (
                            <label
                              key={sub.id}
                              className={`flex items-start space-x-3 p-3.5 rounded-xl border cursor-pointer transition ${
                                isSelected ? 'bg-indigo-50/70 border-indigo-600 shadow-2xs' : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`kriteria_${k.id}`}
                                checked={isSelected}
                                onChange={() => handleSubChange(k.id, sub.id)}
                                className="mt-0.5 text-indigo-600 focus:ring-indigo-500"
                              />
                              <div className="flex-1">
                                <p className="text-xs font-bold text-slate-900">{sub.label}</p>
                                <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">Skor: {sub.skor}</p>
                              </div>
                            </label>
                          );
                        })}
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Catatan penilaian (opsional)..."
                        value={penilaianMap[k.id]?.catatan || ''}
                        onChange={(e) => handleCatatanChange(k.id, e.target.value)}
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {isDihujui && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition shadow-sm disabled:opacity-50"
            >
              {saving ? 'Menyimpan Penilaian...' : 'Simpan Penilaian'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
