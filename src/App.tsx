import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { MainLayout } from './components/MainLayout';

import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { PeriodePage } from './pages/PeriodePage';
import { KriteriaPage } from './pages/KriteriaPage';
import { AlternatifPage } from './pages/AlternatifPage';
import { PenilaianPage } from './pages/PenilaianPage';
import { VerifikasiPage } from './pages/VerifikasiPage';
import { PerhitunganPage } from './pages/PerhitunganPage';
import { LaporanPage } from './pages/LaporanPage';
import { UsersPage } from './pages/UsersPage';
import { ProfilPage } from './pages/ProfilPage';
import { NotFoundPage } from './pages/NotFoundPage';

const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 text-slate-600">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" />
        <span className="ml-3 font-medium">Memuat sesi pengguna...</span>
      </div>
    );
  }

  if (token && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/periode" element={<PeriodePage />} />
              <Route path="/kriteria" element={<KriteriaPage />} />
              <Route path="/alternatif" element={<AlternatifPage />} />
              <Route path="/perhitungan" element={<PerhitunganPage />} />
              <Route path="/perhitungan/:id" element={<PerhitunganPage />} />
              <Route path="/laporan" element={<LaporanPage />} />
              <Route path="/profil" element={<ProfilPage />} />

              <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'KEPALA_LAB']} />}>
                <Route path="/alternatif/:id/penilaian" element={<PenilaianPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['KAPRODI']} />}>
                <Route path="/verifikasi" element={<VerifikasiPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="/users" element={<UsersPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;