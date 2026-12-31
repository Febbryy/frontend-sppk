import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-4">
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm max-w-md w-full text-center">
        <p className="text-sm font-semibold text-emerald-700 tabular-nums mb-2">404</p>
        <h1 className="text-xl font-bold text-slate-900 mb-2">Halaman Tidak Ditemukan</h1>
        <p className="text-sm text-slate-500 mb-6">
          Alamat yang kamu buka tidak tersedia atau sudah dipindahkan.
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-lg transition"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
};