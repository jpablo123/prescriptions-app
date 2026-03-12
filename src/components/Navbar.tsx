'use client';

import Link from 'next/link';
import { useAuth } from '@/store/auth';

export default function Navbar() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const navLinks = {
    admin: [
      { href: '/admin', label: 'Dashboard' },
      { href: '/admin/prescriptions', label: 'Prescripciones' },
    ],
    doctor: [
      { href: '/doctor/prescriptions', label: 'Mis Prescripciones' },
      { href: '/doctor/prescriptions/new', label: 'Nueva Prescripcion' },
    ],
    patient: [
      { href: '/patient/prescriptions', label: 'Mis Prescripciones' },
    ],
  };

  const roleLabels = { admin: 'Admin', doctor: 'Medico', patient: 'Paciente' };

  return (
    <nav className="bg-slate-900 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <span className="text-xl font-bold text-white tracking-tight">
              <span className="text-indigo-400">Rx</span>App
            </span>
            {navLinks[user.role]?.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-slate-300 hover:text-white hover:bg-slate-800 px-3 py-2 rounded-md transition-all duration-200 text-sm font-medium"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-semibold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-white leading-tight">{user.name}</p>
                <p className="text-xs text-slate-400">{roleLabels[user.role]}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="text-sm text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md font-medium transition-all duration-200"
            >
              Cerrar sesion
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
