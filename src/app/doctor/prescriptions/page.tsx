'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import AuthGuard from '@/components/AuthGuard';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';

interface Prescription {
  id: string;
  code: string;
  status: 'pending' | 'consumed';
  notes: string | null;
  createdAt: string;
  patient: { user: { name: string; email: string } };
  items: { name: string }[];
}

interface PaginatedResponse {
  data: Prescription[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export default function DoctorPrescriptionsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>}>
      <DoctorPrescriptions />
    </Suspense>
  );
}

function DoctorPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();

  const status = searchParams.get('status') || '';
  const page = searchParams.get('page') || '1';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        params.set('page', page);
        params.set('limit', '10');

        const { data } = await api.get<PaginatedResponse>(`/prescriptions?${params}`);
        setPrescriptions(data.data);
        setMeta(data.meta);
      } catch {
        toast.error('Error al cargar prescripciones');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [status, page]);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (key !== 'page') params.set('page', '1');
    router.push(`?${params.toString()}`);
  };

  return (
    <AuthGuard roles={['doctor']}>
      <Navbar />
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Mis Prescripciones</h1>
              <p className="mt-1 text-sm text-slate-500">Gestiona las prescripciones de tus pacientes</p>
            </div>
            <Link
              href="/doctor/prescriptions/new"
              className="inline-flex items-center bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 text-sm font-semibold transition-all duration-200 shadow-lg shadow-indigo-200"
            >
              + Nueva Prescripcion
            </Link>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
            <div className="flex gap-4 items-center">
              <label className="text-sm font-medium text-slate-700">Filtrar por estado:</label>
              <select
                value={status}
                onChange={(e) => updateFilter('status', e.target.value)}
                className="border-2 border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              >
                <option value="">Todos los estados</option>
                <option value="pending">Pendiente</option>
                <option value="consumed">Consumida</option>
              </select>
            </div>
          </div>

          {/* Tabla */}
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            </div>
          ) : prescriptions.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
              <p className="text-slate-500 text-base">No hay prescripciones{status ? ` con estado "${status}"` : ''}.</p>
            </div>
          ) : (
            <>
              <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-800">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-200 uppercase tracking-wider">Codigo</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-200 uppercase tracking-wider">Paciente</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-200 uppercase tracking-wider">Items</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-200 uppercase tracking-wider">Estado</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-200 uppercase tracking-wider">Fecha</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-200 uppercase tracking-wider">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-100">
                    {prescriptions.map((rx, index) => (
                      <tr key={rx.id} className={`hover:bg-indigo-50 transition-colors ${index % 2 === 1 ? 'bg-slate-50' : ''}`}>
                        <td className="px-6 py-4 text-sm font-mono font-semibold text-indigo-600">{rx.code}</td>
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{rx.patient.user.name}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {rx.items.map((i) => i.name).join(', ')}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-1 text-xs rounded-full font-semibold ${
                            rx.status === 'pending'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}>
                            {rx.status === 'pending' ? 'Pendiente' : 'Consumida'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {new Date(rx.createdAt).toLocaleDateString('es-ES')}
                        </td>
                        <td className="px-6 py-4">
                          <Link
                            href={`/doctor/prescriptions/${rx.id}`}
                            className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold transition-colors"
                          >
                            Ver detalle
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paginacion */}
              <div className="flex justify-between items-center mt-6">
                <span className="text-sm font-medium text-slate-600">
                  {meta.total} prescripcion(es) - Pagina {meta.page} de {meta.totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateFilter('page', String(+page - 1))}
                    disabled={+page <= 1}
                    className="px-4 py-2 border-2 border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() => updateFilter('page', String(+page + 1))}
                    disabled={+page >= meta.totalPages}
                    className="px-4 py-2 border-2 border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
