import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { Alternatif, Periode } from '../types';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Edit2, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AlternatifPage: React.FC = () => {
  const { user } = useAuth();
  const [alternatifList, setAlternatifList] = useState<Alternatif[]>([]);
  const [periodeList, setPeriodeList] = useState<Periode[]>([]);
  const [selectedPeriode, setSelectedPeriode] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedJenis, setSelectedJenis] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [periodeId, setPeriodeId] = useState<number>(0);
  const [namaBarang, setNamaBarang] = useState('');
  const [jenis, setJenis] = useState<'ALAT' | 'BAHAN'>('ALAT');
  const [spesifikasi, setSpesifikasi] = useState('');
  const [jumlah, setJumlah] = useState<number>(1);
  const [satuan, setSatuan] = useState('Unit');
  const [hargaSatuan, setHargaSatuan] = useState<number>(0);
  const [jumlahPengguna, setJumlahPengguna] = useState<number>(10);
  const [alasan, setAlasan] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      let query = '/alternatif?';
      if (selectedPeriode) query += `periodeId=${selectedPeriode}&`;
      if (selectedStatus) query += `status=${selectedStatus}&`;
      if (selectedJenis) query += `jenis=${selectedJenis}&`;
      if (searchQuery) query += `q=${encodeURIComponent(searchQuery)}&`;

      const [aRes, pRes] = await Promise.all([apiRequest<Alternatif[]>(query), apiRequest<Periode[]>('/periode')]);
      setAlternatifList(aRes || []);
      setPeriodeList(pRes || []);
      if (!periodeId && pRes && pRes.length > 0) {
        setPeriodeId(pRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data alternatif');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedPeriode, selectedStatus, selectedJenis, searchQuery]);

  const openCreateModal = () => {
    setEditId(null);
    setNamaBarang('');
    setJenis('ALAT');
    setSpesifikasi('');
    setJumlah(1);
    setSatuan('Unit');
    setHargaSatuan(0);
    setJumlahPengguna(10);
    setAlasan('');
    if (periodeList.length > 0) setPeriodeId(periodeList[0].id);
    setShowModal(true);
  };

  const openEditModal = (alt: Alternatif) => {
    setEditId(alt.id);
    setPeriodeId(alt.periodeId);
    setNamaBarang(alt.namaBarang);
    setJenis(alt.jenis);
    setSpesifikasi(alt.spesifikasi || '');
    setJumlah(alt.jumlah);
    setSatuan(alt.satuan);
    setHargaSatuan(alt.hargaSatuan);
    setJumlahPengguna(alt.jumlahPengguna);
    setAlasan(alt.alasan);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        periodeId: Number(periodeId),
        namaBarang,
        jenis,
        spesifikasi: spesifikasi || null,
        jumlah: Number(jumlah),
        satuan,
        hargaSatuan: Number(hargaSatuan),
        jumlahPengguna: Number(jumlahPengguna),
        alasan,
      };

      if (editId) {
        await apiRequest(`/alternatif/${editId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setSuccess('Alternatif barang berhasil diperbarui');
      } else {
        await apiRequest('/alternatif', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccess('Alternatif barang berhasil diusulkan');
      }
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan alternatif barang');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus usulan barang ini?')) return;
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/alternatif/${id}`, { method: 'DELETE' });
      setSuccess('Alternatif berhasil dihapus');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Gagal menghapus alternatif');
    }
  };

  const canWrite = user?.role === 'ADMIN' || user?.role === 'KEPALA_LAB';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Daftar Alternatif (Barang Usulan)</h2>
          <p className="text-sm text-slate-500">Kelola dan usulkan alat & bahan praktikum untuk periode pengadaan.</p>
        </div>
        {canWrite && (
          <button
            onClick={openCreateModal}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Usulkan Barang</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">{error}</div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
          {success}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs grid grid-cols-1 sm:grid-cols-4 gap-4">
        <input
          type="text"
          placeholder="Cari nama barang..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
        />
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
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white"
        >
          <option value="">Semua Status</option>
          <option value="MENUNGGU">Menunggu</option>
          <option value="DISETUJUI">Disetujui</option>
          <option value="DITOLAK">Ditolak</option>
        </select>
        <select
          value={selectedJenis}
          onChange={(e) => setSelectedJenis(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white"
        >
          <option value="">Semua Jenis (Alat/Bahan)</option>
          <option value="ALAT">Alat</option>
          <option value="BAHAN">Bahan</option>
        </select>
      </div>

      {/* Tabel Alternatif */}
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
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Pengguna</th>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white text-sm">
                {alternatifList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      Tidak ada alternatif barang ditemukan.
                    </td>
                  </tr>
                ) : (
                  alternatifList.map((alt) => (
                    <tr key={alt.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">{alt.namaBarang}</p>
                        <p className="text-xs text-slate-500 line-clamp-1">{alt.spesifikasi || alt.alasan}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-700">{alt.jenis}</span>
                        <p className="text-xs text-slate-500">
                          {alt.jumlah} {alt.satuan}
                        </p>
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-700">
                        Rp {alt.hargaSatuan.toLocaleString('id-ID')}
                      </td>
                      <td className="px-6 py-4 text-slate-700">{alt.jumlahPengguna} mhs/org</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center space-x-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                            alt.status === 'DISETUJUI'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : alt.status === 'DITOLAK'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          <span>{alt.status}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {alt.status === 'DISETUJUI' && canWrite && (
                          <Link
                            to={`/alternatif/${alt.id}/penilaian`}
                            className="inline-flex items-center space-x-1 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition"
                            title="Nilai Kriteria"
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>Nilai</span>
                          </Link>
                        )}
                        {canWrite && (
                          <button
                            onClick={() => openEditModal(alt)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {canWrite && (
                          <button
                            onClick={() => handleDelete(alt.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900">{editId ? 'Edit Alternatif Barang' : 'Usulkan Barang Baru'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Periode Pengadaan</label>
                <select
                  value={periodeId}
                  onChange={(e) => setPeriodeId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white"
                >
                  {periodeList.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Nama Barang</label>
                <input
                  type="text"
                  required
                  value={namaBarang}
                  onChange={(e) => setNamaBarang(e.target.value)}
                  placeholder="Mis. Mikroskop Binokuler / Reagen Kimia HCl"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Jenis</label>
                  <select
                    value={jenis}
                    onChange={(e) => setJenis(e.target.value as 'ALAT' | 'BAHAN')}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white"
                  >
                    <option value="ALAT">Alat</option>
                    <option value="BAHAN">Bahan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Satuan</label>
                  <input
                    type="text"
                    required
                    value={satuan}
                    onChange={(e) => setSatuan(e.target.value)}
                    placeholder="Unit / Botol / Pack"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Jumlah</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={jumlah}
                    onChange={(e) => setJumlah(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Harga Satuan (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={hargaSatuan}
                    onChange={(e) => setHargaSatuan(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Jumlah Pengguna (Mahasiswa/Praktikum)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={jumlahPengguna}
                  onChange={(e) => setJumlahPengguna(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Spesifikasi (Opsional)</label>
                <textarea
                  rows={2}
                  value={spesifikasi}
                  onChange={(e) => setSpesifikasi(e.target.value)}
                  placeholder="Spesifikasi teknis rinci..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Alasan Pengadaan</label>
                <textarea
                  rows={2}
                  required
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
                  placeholder="Urgensi kebutuhan praktikum..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition"
                >
                  Simpan Usulan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
