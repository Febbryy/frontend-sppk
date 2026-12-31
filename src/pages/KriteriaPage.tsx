import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { Kriteria } from '../types';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Check, AlertCircle } from 'lucide-react';

export const KriteriaPage: React.FC = () => {
  const { user } = useAuth();
  const [kriteriaList, setKriteriaList] = useState<Kriteria[]>([]);
  const [, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Bobot Form State (Array of { id, bobot })
  const [bobotMap, setBobotMap] = useState<Record<number, string>>({});
  const [savingBobot, setSavingBobot] = useState(false);

  // Kriteria Modal State
  const [showKriteriaModal, setShowKriteriaModal] = useState(false);
  const [editKriteriaId, setEditKriteriaId] = useState<number | null>(null);
  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');
  const [atribut, setAtribut] = useState<'BENEFIT' | 'COST'>('BENEFIT');
  const [sumberNilai, setSumberNilai] = useState<'PILIHAN' | 'BIAYA' | 'PENGGUNA'>('PILIHAN');
  const [urutan, setUrutan] = useState(1);

  // Subkriteria Modal State
  const [showSubModal, setShowSubModal] = useState(false);
  const [targetKriteriaId, setTargetKriteriaId] = useState<number | null>(null);
  const [subLabel, setSubLabel] = useState('');
  const [subSkor, setSubSkor] = useState(5);
  const [subBatasMin, setSubBatasMin] = useState<string>('');
  const [subBatasMax, setSubBatasMax] = useState<string>('');
  const [subKeterangan, setSubKeterangan] = useState('');

  const fetchKriteria = async () => {
    try {
      setLoading(true);
      const res = await apiRequest<Kriteria[]>('/kriteria');
      setKriteriaList(res || []);
      const map: Record<number, string> = {};
      (res || []).forEach((k) => {
        map[k.id] = k.bobot.toString();
      });
      setBobotMap(map);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat daftar kriteria');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKriteria();
  }, []);

  const totalBobot = Object.values(bobotMap).reduce((acc, val) => acc + (parseFloat(val) || 0), 0);
  const isBobotValid = Math.abs(totalBobot - 1.0) < 0.0001;

  const handleSaveBobot = async () => {
    setError('');
    setSuccess('');
    setSavingBobot(true);
    try {
      const payload = Object.entries(bobotMap).map(([id, bobot]) => ({
        id: Number(id),
        bobot: parseFloat(bobot) || 0,
      }));
      await apiRequest('/kriteria/bobot', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setSuccess('Bobot kriteria berhasil diperbarui (Total = 1.00)');
      fetchKriteria();
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan bobot. Pastikan total bobot tepat 1.00');
    } finally {
      setSavingBobot(false);
    }
  };

  const handleKriteriaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editKriteriaId) {
        await apiRequest(`/kriteria/${editKriteriaId}`, {
          method: 'PATCH',
          body: JSON.stringify({ nama, atribut, sumberNilai, urutan: Number(urutan) }),
        });
        setSuccess('Kriteria berhasil diperbarui');
      } else {
        await apiRequest('/kriteria', {
          method: 'POST',
          body: JSON.stringify({ kode, nama, atribut, sumberNilai, urutan: Number(urutan) }),
        });
        setSuccess('Kriteria baru berhasil dibuat');
      }
      setShowKriteriaModal(false);
      fetchKriteria();
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan kriteria');
    }
  };

  const handleDeleteKriteria = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus kriteria ini?')) return;
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/kriteria/${id}`, { method: 'DELETE' });
      setSuccess('Kriteria berhasil dihapus');
      fetchKriteria();
    } catch (err: any) {
      setError(err.message || 'Gagal menghapus kriteria');
    }
  };

  const handleSubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetKriteriaId) return;
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/kriteria/${targetKriteriaId}/subkriteria`, {
        method: 'POST',
        body: JSON.stringify({
          label: subLabel,
          skor: Number(subSkor),
          batasMin: subBatasMin !== '' ? Number(subBatasMin) : null,
          batasMax: subBatasMax !== '' ? Number(subBatasMax) : null,
          keterangan: subKeterangan || null,
        }),
      });
      setSuccess('Subkriteria berhasil ditambahkan');
      setShowSubModal(false);
      fetchKriteria();
    } catch (err: any) {
      setError(err.message || 'Gagal menambahkan subkriteria');
    }
  };

  const handleDeleteSub = async (subId: number) => {
    if (!confirm('Hapus subkriteria ini?')) return;
    try {
      await apiRequest(`/subkriteria/${subId}`, { method: 'DELETE' });
      setSuccess('Subkriteria berhasil dihapus');
      fetchKriteria();
    } catch (err: any) {
      setError(err.message || 'Gagal menghapus subkriteria');
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Kriteria & Bobot Penilaian</h2>
          <p className="text-sm text-slate-500">Atur kriteria penilaian, subkriteria, dan bobot numerik (total bobot wajib 1.00).</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              setEditKriteriaId(null);
              setKode('');
              setNama('');
              setAtribut('BENEFIT');
              setSumberNilai('PILIHAN');
              setUrutan(kriteriaList.length + 1);
              setShowKriteriaModal(true);
            }}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kriteria</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center space-x-3">
          <Check className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Box Pengaturan Bobot */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">Pengaturan Bobot Kriteria</h3>
            <p className="text-xs text-slate-500">Sesuaikan bobot setiap kriteria. Jumlah total bobot wajib bernilai persis 1.00.</p>
          </div>
          <div className="flex items-center space-x-3">
            <span
              className={`text-xs font-bold px-3 py-1.5 rounded-xl border ${
                isBobotValid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              Total Bobot: {totalBobot.toFixed(4)} {isBobotValid ? '(Valid)' : '(Harus 1.00)'}
            </span>
            {isAdmin && (
              <button
                onClick={handleSaveBobot}
                disabled={!isBobotValid || savingBobot}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-xs font-semibold transition shadow-sm"
              >
                {savingBobot ? 'Menyimpan...' : 'Simpan Bobot'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kriteriaList.map((k) => (
            <div key={k.id} className="p-4 bg-slate-50/70 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">{k.kode}</span>
                <span className="text-xs font-semibold text-slate-500">{k.atribut}</span>
              </div>
              <p className="text-sm font-semibold text-slate-800 line-clamp-1">{k.nama}</p>
              <div className="flex items-center space-x-2 pt-2 border-t border-slate-200/60">
                <span className="text-xs text-slate-500">Bobot:</span>
                {isAdmin ? (
                  <input
                    type="number"
                    step="0.0001"
                    min="0"
                    max="1"
                    value={bobotMap[k.id] ?? k.bobot}
                    onChange={(e) => setBobotMap({ ...bobotMap, [k.id]: e.target.value })}
                    className="w-24 px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                ) : (
                  <span className="text-xs font-bold text-slate-900">{k.bobot}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabel Rinci Kriteria & Subkriteria */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Daftar Kriteria & Subkriteria Penilaian</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {kriteriaList.length === 0 ? (
            <div className="p-12 text-center text-slate-400">Belum ada kriteria terdaftar.</div>
          ) : (
            kriteriaList.map((k) => (
              <div key={k.id} className="p-6 space-y-4 hover:bg-slate-50/50 transition">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      {k.kode}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{k.nama}</h4>
                      <p className="text-xs text-slate-500">
                        Atribut: <span className="font-semibold text-slate-700">{k.atribut}</span> • Sumber Nilai:{' '}
                        <span className="font-semibold text-slate-700">{k.sumberNilai}</span> • Bobot:{' '}
                        <span className="font-semibold text-slate-700">{k.bobot}</span>
                      </p>
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setTargetKriteriaId(k.id);
                          setSubLabel('');
                          setSubSkor(5);
                          setSubBatasMin('');
                          setSubBatasMax('');
                          setSubKeterangan('');
                          setShowSubModal(true);
                        }}
                        className="inline-flex items-center space-x-1 text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah Subkriteria</span>
                      </button>
                      <button
                        onClick={() => handleDeleteKriteria(k.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition"
                        title="Hapus Kriteria"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Subkriteria List */}
                <div className="pl-11">
                  {k.subkriteria && k.subkriteria.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {k.subkriteria.map((sub) => (
                        <div key={sub.id} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-2xs">
                          <div>
                            <p className="text-xs font-bold text-slate-800">{sub.label}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Skor: <span className="font-bold text-indigo-600">{sub.skor}</span>
                              {sub.batasMin !== null && sub.batasMax !== null ? ` (${sub.batasMin} - ${sub.batasMax})` : ''}
                            </p>
                          </div>
                          {isAdmin && (
                            <button
                              onClick={() => handleDeleteSub(sub.id)}
                              className="text-slate-400 hover:text-rose-600 p-1"
                              title="Hapus Subkriteria"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      {k.sumberNilai === 'PILIHAN' ? 'Belum ada subkriteria terdaftar.' : `Nilai diisi otomatis berdasarkan ${k.sumberNilai.toLowerCase()}.`}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal Tambah Kriteria */}
      {showKriteriaModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-6">
            <h3 className="text-lg font-bold text-slate-900">Tambah Kriteria Baru</h3>
            <form onSubmit={handleKriteriaSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Kode Kriteria</label>
                <input
                  type="text"
                  required
                  value={kode}
                  onChange={(e) => setKode(e.target.value)}
                  placeholder="Mis. C5"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Nama Kriteria</label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Mis. Kompatibilitas Kurikulum"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Atribut</label>
                  <select
                    value={atribut}
                    onChange={(e) => setAtribut(e.target.value as 'BENEFIT' | 'COST')}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white"
                  >
                    <option value="BENEFIT">Benefit</option>
                    <option value="COST">Cost</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Sumber Nilai</label>
                  <select
                    value={sumberNilai}
                    onChange={(e) => setSumberNilai(e.target.value as 'PILIHAN' | 'BIAYA' | 'PENGGUNA')}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white"
                  >
                    <option value="PILIHAN">Pilihan</option>
                    <option value="BIAYA">Biaya</option>
                    <option value="PENGGUNA">Pengguna</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Urutan</label>
                <input
                  type="number"
                  required
                  value={urutan}
                  onChange={(e) => setUrutan(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowKriteriaModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition"
                >
                  Simpan Kriteria
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Subkriteria */}
      {showSubModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-6">
            <h3 className="text-lg font-bold text-slate-900">Tambah Subkriteria Baru</h3>
            <form onSubmit={handleSubSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Label Subkriteria</label>
                <input
                  type="text"
                  required
                  value={subLabel}
                  onChange={(e) => setSubLabel(e.target.value)}
                  placeholder="Mis. Sangat Tinggi / > 50 unit"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Skor (1 - 5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    required
                    value={subSkor}
                    onChange={(e) => setSubSkor(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Batas Min (Opt)</label>
                  <input
                    type="number"
                    step="any"
                    value={subBatasMin}
                    onChange={(e) => setSubBatasMin(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Batas Max (Opt)</label>
                  <input
                    type="number"
                    step="any"
                    value={subBatasMax}
                    onChange={(e) => setSubBatasMax(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Keterangan (Opt)</label>
                  <input
                    type="text"
                    value={subKeterangan}
                    onChange={(e) => setSubKeterangan(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowSubModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition"
                >
                  Simpan Subkriteria
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
