import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Calendar,
  Sliders,
  Package,
  CheckSquare,
  Calculator,
  FileText,
  Users,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

export const MainLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const roleBadgeColor =
    user?.role === 'ADMIN'
      ? 'bg-purple-100 text-purple-800 border-purple-200'
      : user?.role === 'KEPALA_LAB'
      ? 'bg-blue-100 text-blue-800 border-blue-200'
      : 'bg-emerald-100 text-emerald-800 border-emerald-200';

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'KEPALA_LAB', 'KAPRODI'] },
    { to: '/periode', label: 'Periode Pengadaan', icon: Calendar, roles: ['ADMIN', 'KEPALA_LAB', 'KAPRODI'] },
    { to: '/kriteria', label: 'Kriteria & Bobot', icon: Sliders, roles: ['ADMIN', 'KEPALA_LAB', 'KAPRODI'] },
    { to: '/alternatif', label: 'Daftar Alternatif', icon: Package, roles: ['ADMIN', 'KEPALA_LAB', 'KAPRODI'] },
    { to: '/verifikasi', label: 'Verifikasi Kaprodi', icon: CheckSquare, roles: ['ADMIN', 'KEPALA_LAB', 'KAPRODI'] },
    { to: '/perhitungan', label: 'Perhitungan SPK', icon: Calculator, roles: ['ADMIN', 'KEPALA_LAB', 'KAPRODI'] },
    { to: '/laporan', label: 'Laporan & PDF', icon: FileText, roles: ['ADMIN', 'KEPALA_LAB', 'KAPRODI'] },
    { to: '/users', label: 'Manajemen User', icon: Users, roles: ['ADMIN'] },
    { to: '/profil', label: 'Profil Saya', icon: User, roles: ['ADMIN', 'KEPALA_LAB', 'KAPRODI'] },
  ];

  const filteredNav = navItems.filter((item) => user && item.roles.includes(user.role));

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200 fixed inset-y-0 z-30">
        <div className="p-6 border-b border-slate-100 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
            SP
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 leading-tight">SPK Lab</h1>
            <p className="text-xs text-slate-500">Prioritas Pengadaan</p>
          </div>
        </div>

        <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {filteredNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between mb-3 px-2">
            <div className="truncate pr-2">
              <p className="text-xs font-semibold text-slate-900 truncate">{user?.nama}</p>
              <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
            </div>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${roleBadgeColor}`}>
              {user?.role}
            </span>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center space-x-2 bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 text-xs font-medium py-2 rounded-lg transition shadow-2xs"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header & Drawer */}
      <div className="lg:hidden flex flex-col flex-1">
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sticky top-0 z-30">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-600 hover:text-slate-900 p-1 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <span className="font-bold text-slate-900">SPK Lab Praktikum</span>
          </div>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${roleBadgeColor}`}>
            {user?.role}
          </span>
        </header>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div
              className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl flex flex-col p-6 space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b pb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                    SP
                  </div>
                  <span className="font-bold text-slate-900">SPK Lab</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 space-y-1 overflow-y-auto">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-700 font-semibold'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`
                      }
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button
                  onClick={logout}
                  className="w-full flex items-center justify-center space-x-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium py-2.5 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar Sesi</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <div className="flex-1 p-6 lg:p-10 max-w-7xl w-full mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
