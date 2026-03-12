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
  author: { user: { name: string } };
  items: { name: string }[];
}

export default function PatientPrescriptionsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>}>
      <PatientPrescriptions />
    </Suspense>
  );
}

function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();

  const status = searchParams.get('status') || '';
  const page = searchParams.get('page') || '1';

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      params.set('page', page);
      params.set('limit', '10');

      const { data } = await api.get(`/me/prescriptions?${params}`);
      setPrescriptions(data.data);
      setMeta(data.meta);
    } catch {
      toast.error('Error al cargar prescripciones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [status, page]);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== 'page') params.set('page', '1');
    router.push(`?${params.toString()}`);
  };

  const handleConsume = async (id: string) => {
    try {
      await api.put(`/prescriptions/${id}/consume`);
      toast.success('Prescripcion marcada como consumida');
      fetchData();
    } catch {
      toast.error('Error al marcar como consumida');
    }
  };

  const handleDownloadPdf = async (id: string, code: string) => {
    try {
      const { data } = await api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `prescripcion-${code}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF descargado');
    } catch {
      toast.error('Error al descargar PDF');
    }
  };

  return (
    <AuthGuard roles={['patient']}>
      <Navbar />
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Mis Prescripciones</h1>
            <p className="mt-1 text-sm text-slate-500">Consulta y gestiona tus prescripciones medicas</p>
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

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            </div>
          ) : prescriptions.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
              <p className="text-slate-500 text-base">No tienes prescripciones{status ? ` con estado "${status}"` : ''}.</p>
            </div>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                {prescriptions.map((rx) => (
                  <div key={rx.id} className="bg-white shadow-sm rounded-xl border border-slate-200 p-6 hover:shadow-md hover:border-indigo-200 transition-all duration-200">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <Link
                          href={`/patient/prescriptions/${rx.id}`}
                          className="font-mono text-indigo-600 hover:text-indigo-800 font-semibold text-base transition-colors"
                        >
                          {rx.code}
                        </Link>
                        <p className="text-sm text-slate-500 mt-1">
                          Dr(a). {rx.author.user.name} - {new Date(rx.createdAt).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs rounded-full font-semibold ${
                        rx.status === 'pending' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {rx.status === 'pending' ? 'Pendiente' : 'Consumida'}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 mb-4">
                      {rx.items.map((i) => i.name).join(', ')}
                    </p>

                    <div className="flex gap-2 border-t border-slate-100 pt-4">
                      {rx.status === 'pending' && (
                        <button
                          onClick={() => handleConsume(rx.id)}
                          className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
                        >
                          Marcar consumida
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadPdf(rx.id, rx.code)}
                        className="border-2 border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors"
                      >
                        Descargar PDF
                      </button>
                    </div>
                  </div>
                ))}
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
