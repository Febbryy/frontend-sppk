import React, { useState } from 'react';
import { KeyRound, User as UserIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

interface ApiFieldDetail {
  field?: string;
  message?: string;
}

interface ParsedError {
  message: string;
  details: ApiFieldDetail[];
}

function parseError(err: unknown): ParsedError {
  if (err && typeof err === 'object') {
    const e = err as { message?: unknown; details?: unknown };
    const message = typeof e.message === 'string' ? e.message : 'Gagal mengubah password';
    const details = Array.isArray(e.details) ? (e.details as ApiFieldDetail[]) : [];
    return { message, details };
  }
  return { message: 'Gagal mengubah password', details: [] };
}

export const ProfilPage: React.FC = () => {
  const { user } = useAuth();
  const [passwordLama, setPasswordLama] = useState('');
  const [passwordBaru, setPasswordBaru] = useState('');
  const [konfirmasiPassword, setKonfirmasiPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSuccess('');

    const lokal: Record<string, string> = {};
    if (!passwordLama) lokal.passwordLama = 'Password lama wajib diisi';
    if (passwordBaru.length < 8) lokal.passwordBaru = 'Password baru minimal 8 karakter';
    if (passwordBaru !== konfirmasiPassword) {
      lokal.konfirmasiPassword = 'Konfirmasi password tidak cocok';
    }
    if (Object.keys(lokal).length > 0) {
      setFieldErrors(lokal);
      return;
    }

    setSaving(true);
    try {
      await apiRequest<void>('/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({ passwordLama, passwordBaru }),
      });
      setSuccess('Password berhasil diperbarui.');
      setPasswordLama('');
      setPasswordBaru('');
      setKonfirmasiPassword('');
    } catch (err: unknown) {
      const parsed = parseError(err);
      const nextFields: Record<string, string> = {};
      for (const d of parsed.details) {
        if (d.field && d.message) {
          nextFields[d.field] = d.message;
        }
      }
      setFieldErrors(nextFields);
      setError(parsed.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Profil Saya</h2>
        <p className="text-sm text-slate-500">
          Informasi akun aktif dan pengaturan keamanan password.
        </p>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">{user?.nama ?? '-'}</h3>
            <p className="text-sm text-slate-500">{user?.email ?? '-'}</p>
          </div>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
          <div>
            <dt className="text-slate-500">Nama Lengkap</dt>
            <dd className="font-medium text-slate-900 mt-0.5">{user?.nama ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Role</dt>
            <dd className="mt-0.5">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                {user?.role ?? '-'}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <KeyRound className="w-5 h-5 text-slate-700" />
          <h3 className="text-base font-semibold text-slate-900">Ubah Password</h3>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="passwordLama" className="block text-sm font-medium text-slate-700 mb-1">
              Password Lama
            </label>
            <input
              id="passwordLama"
              type="password"
              value={passwordLama}
              onChange={(e) => setPasswordLama(e.target.value)}
              autoComplete="current-password"
              className="w-full min-h-[44px] px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
            {fieldErrors.passwordLama && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.passwordLama}</p>
            )}
          </div>

          <div>
            <label htmlFor="passwordBaru" className="block text-sm font-medium text-slate-700 mb-1">
              Password Baru (minimal 8 karakter)
            </label>
            <input
              id="passwordBaru"
              type="password"
              value={passwordBaru}
              onChange={(e) => setPasswordBaru(e.target.value)}
              autoComplete="new-password"
              className="w-full min-h-[44px] px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
            {fieldErrors.passwordBaru && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.passwordBaru}</p>
            )}
          </div>

          <div>
            <label htmlFor="konfirmasiPassword" className="block text-sm font-medium text-slate-700 mb-1">
              Konfirmasi Password Baru
            </label>
            <input
              id="konfirmasiPassword"
              type="password"
              value={konfirmasiPassword}
              onChange={(e) => setKonfirmasiPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full min-h-[44px] px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
            {fieldErrors.konfirmasiPassword && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.konfirmasiPassword}</p>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              {saving ? 'Menyimpan...' : 'Simpan Password Baru'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};