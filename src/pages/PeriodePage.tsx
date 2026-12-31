import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { Periode } from '../types';
import { useAuth } from '../context/AuthContext';
import { Calendar, Plus, Trash2, Edit2, CheckCircle, XCircle } from 'lucide-react';

export const PeriodePage: React.FC = () => {
  const { user } = useAuth();
  const [periodeList, setPeriodeList] = useState<Periode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [nama, setNama] = useState('');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [status, setStatus] = useState<'BUKA' | 'TUTUP'>('BUKA');

  const fetchPeriode = async () => {
    try {
      setLoading(true);
      const res = await apiRequest<Periode[]>('/periode');
      setPeriodeList(res || []);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat daftar periode');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPeriode();
  }, []);

  const openCreateModal = () => {
    setEditId(null);
    setNama('');
    setTanggalMulai('');
    setTanggalSelesai('');
    setStatus('BUKA');
    setShowModal(true);
  };

  const openEditModal = (p: Periode) => {
    setEditId(p.id);
    setNama(p.nama);
    setTanggalMulai(p.tanggalMulai);
    setTanggalSelesai(p.tanggalSelesai);
    setStatus(p.status);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editId) {
        await apiRequest(`/periode/${editId}`, {
          method: 'PATCH',
          body: JSON.stringify({ nama, tanggalMulai, tanggalSelesai, status }),
        });
        setSuccess('Periode berhasil diperbarui');
      } else {
        await apiRequest('/periode', {
          method: 'POST',
          body: JSON.stringify({ nama, tanggalMulai, tanggalSelesai, status }),
        });
        setSuccess('Periode baru berhasil dibuat');
      }
      setShowModal(false);
      fetchPeriode();
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan periode');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus periode ini?')) return;
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/periode/${id}`, { method: 'DELETE' });
      setSuccess('Periode berhasil dihapus');
      fetchPeriode();
    } catch (err: any) {
      setError(err.message || 'Gagal menghapus periode');
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Manajemen Periode Pengadaan</h2>
          <p className="text-sm text-slate-500">Kelola jadwal periode pengadaan alat dan bahan praktikum laboratorium.</p>
        </div>
        {isAdmin && (
          <button
            onClick={openCreateModal}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Periode</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
          {success}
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
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Nama Periode</th>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Tanggal Mulai</th>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Tanggal Selesai</th>
                  <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider">Status</th>
                  {isAdmin && <th className="px-6 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wider text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white text-sm">
                {periodeList.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 5 : 4} className="px-6 py-12 text-center text-slate-400">
                      Belum ada periode pengadaan terdaftar.
                    </td>
                  </tr>
                ) : (
                  periodeList.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4 font-semibold text-slate-800 flex items-center space-x-3">
                        <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>{p.nama}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{p.tanggalMulai}</td>
                      <td className="px-6 py-4 text-slate-600">{p.tanggalSelesai}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                            p.status === 'BUKA'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {p.status === 'BUKA' ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          <span>{p.status}</span>
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                            title="Edit Periode"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Hapus Periode"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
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
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-6">
            <h3 className="text-lg font-bold text-slate-900">{editId ? 'Edit Periode' : 'Tambah Periode Baru'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Nama Periode</label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Mis. Periode 2025/2026 Ganjil"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Tanggal Mulai</label>
                  <input
                    type="date"
                    required
                    value={tanggalMulai}
                    onChange={(e) => setTanggalMulai(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Tanggal Selesai</label>
                  <input
                    type="date"
                    required
                    value={tanggalSelesai}
                    onChange={(e) => setTanggalSelesai(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'BUKA' | 'TUTUP')}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white"
                >
                  <option value="BUKA">BUKA</option>
                  <option value="TUTUP">TUTUP</option>
                </select>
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
                  Simpan Periode
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
