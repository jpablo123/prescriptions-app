'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      const profile = useAuth.getState().user;
      toast.success(`Bienvenido, ${profile?.name}`);

      // Redirigir según rol
      const redirectMap = {
        admin: '/admin',
        doctor: '/doctor/prescriptions',
        patient: '/patient/prescriptions',
      };
      router.push(redirectMap[profile!.role]);
    } catch {
      toast.error('Credenciales invalidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900"></div>
      <div className="relative max-w-md w-full mx-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 space-y-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 mb-4">
              <span className="text-2xl font-bold text-white">Rx</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900">RxApp</h1>
            <p className="mt-2 text-base text-slate-500">Sistema de Prescripciones Medicas</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="block w-full px-4 py-3 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-base"
                placeholder="tu@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Contrasena
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="block w-full px-4 py-3 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-base"
                placeholder="********"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 rounded-xl text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-indigo-200"
            >
              {loading ? 'Ingresando...' : 'Iniciar sesion'}
            </button>
          </form>

          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <p className="font-semibold text-sm text-slate-700 mb-2">Cuentas de prueba:</p>
            <div className="space-y-1 text-sm text-slate-600">
              <p><span className="font-medium text-slate-800">Admin:</span> admin@test.com / admin123</p>
              <p><span className="font-medium text-slate-800">Medico:</span> dr@test.com / dr123</p>
              <p><span className="font-medium text-slate-800">Paciente:</span> patient@test.com / patient123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
