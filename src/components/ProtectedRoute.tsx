import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: Array<'ADMIN' | 'KEPALA_LAB' | 'KAPRODI'>;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 text-slate-600">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        <span className="ml-3 font-medium">Memuat sesi pengguna...</span>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-4">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-md text-center">
          <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl">
            !
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Akses Ditolak (403)</h2>
          <p className="text-slate-600 text-sm mb-6">
            Anda masuk sebagai <span className="font-semibold text-slate-800">{user.role}</span>. Halaman ini memerlukan role: {allowedRoles.join(', ')}.
          </p>
          <a
            href="/dashboard"
            className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2 rounded-lg text-sm transition"
          >
            Kembali ke Dashboard
          </a>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
