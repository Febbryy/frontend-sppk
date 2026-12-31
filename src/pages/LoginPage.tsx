import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('admin@lab.test');
  const [password, setPassword] = useState('Password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Gagal masuk. Periksa kembali email dan password.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            SP
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white tracking-tight">
          SPK Pengadaan Lab
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Prioritas Alat & Bahan Praktikum Laboratorium (TOPSIS & SAW)
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl sm:px-10 border border-slate-100">
          {error && (
            <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-start space-x-3">
              <span className="font-bold">!</span>
              <div>
                <p className="font-semibold">Login Gagal</p>
                <p className="text-xs mt-0.5">{error}</p>
              </div>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Pengguna
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                  placeholder="nama@lab.test"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 transition disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Masuk Sistem</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider text-center mb-3">
              Atau Gunakan Akun Demo
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('admin@lab.test')}
                className="flex flex-col items-center justify-center p-2.5 border border-slate-200 hover:border-indigo-600 hover:bg-indigo-50/50 rounded-xl text-xs transition"
              >
                <span className="font-bold text-slate-900">Admin</span>
                <span className="text-[10px] text-slate-500 mt-0.5">Full Akses</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('kepala@lab.test')}
                className="flex flex-col items-center justify-center p-2.5 border border-slate-200 hover:border-indigo-600 hover:bg-indigo-50/50 rounded-xl text-xs transition"
              >
                <span className="font-bold text-slate-900">Kepala Lab</span>
                <span className="text-[10px] text-slate-500 mt-0.5">Input & Nilai</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('kaprodi@lab.test')}
                className="flex flex-col items-center justify-center p-2.5 border border-slate-200 hover:border-indigo-600 hover:bg-indigo-50/50 rounded-xl text-xs transition"
              >
                <span className="font-bold text-slate-900">Kaprodi</span>
                <span className="text-[10px] text-slate-500 mt-0.5">Verifikasi</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 text-center mt-3">
              Password default semua akun: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">Password123</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
