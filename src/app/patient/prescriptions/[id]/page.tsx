'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import AuthGuard from '@/components/AuthGuard';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';

interface PrescriptionDetail {
  id: string;
  code: string;
  status: 'pending' | 'consumed';
  notes: string | null;
  createdAt: string;
  consumedAt: string | null;
  patient: { user: { name: string; email: string } };
  author: { specialty: string | null; user: { name: string; email: string } };
  items: { id: string; name: string; dosage: string | null; quantity: number | null; instructions: string | null }[];
}

export default function PatientPrescriptionDetail() {
  const { id } = useParams();
  const [rx, setRx] = useState<PrescriptionDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const { data } = await api.get(`/prescriptions/${id}`);
      setRx(data);
    } catch {
      toast.error('Error al cargar prescripcion');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleConsume = async () => {
    try {
      await api.put(`/prescriptions/${id}/consume`);
      toast.success('Prescripcion marcada como consumida');
      fetchData();
    } catch {
      toast.error('Error al marcar como consumida');
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const { data } = await api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `prescripcion-${rx?.code}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Error al descargar PDF');
    }
  };

  if (loading) {
    return (
      <AuthGuard roles={['patient']}>
        <Navbar />
        <div className="min-h-screen bg-slate-50 flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
      </AuthGuard>
    );
  }

  if (!rx) {
    return (
      <AuthGuard roles={['patient']}>
        <Navbar />
        <div className="min-h-screen bg-slate-50">
          <div className="text-center py-12 text-slate-500 text-base">Prescripcion no encontrada.</div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard roles={['patient']}>
      <Navbar />
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/patient/prescriptions" className="inline-flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-semibold mb-6 transition-colors">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Volver al listado
          </Link>

          <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-800 px-6 py-5 flex justify-between items-start">
              <div>
                <h1 className="text-xl font-bold text-white">{rx.code}</h1>
                <p className="text-sm text-slate-300 mt-1">
                  {new Date(rx.createdAt).toLocaleString('es-ES')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${
                  rx.status === 'pending' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}>
                  {rx.status === 'pending' ? 'Pendiente' : 'Consumida'}
                </span>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Medico</h3>
                  <p className="font-semibold text-slate-900">Dr(a). {rx.author.user.name}</p>
                  <p className="text-sm text-slate-500">{rx.author.specialty || 'Medicina General'}</p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-6">
                <h3 className="font-semibold text-slate-900 mb-4 text-base">Medicamentos</h3>
                <div className="space-y-3">
                  {rx.items.map((item, i) => (
                    <div key={item.id} className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                      <p className="font-semibold text-slate-900">{i + 1}. {item.name}</p>
                      <div className="text-sm text-slate-600 mt-1.5 flex flex-wrap gap-x-4">
                        {item.dosage && <span><span className="font-medium text-slate-700">Dosis:</span> {item.dosage}</span>}
                        {item.quantity && <span><span className="font-medium text-slate-700">Cantidad:</span> {item.quantity}</span>}
                        {item.instructions && <span><span className="font-medium text-slate-700">Indicaciones:</span> {item.instructions}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {rx.notes && (
                <div className="border-t border-slate-200 pt-6 mt-6">
                  <h3 className="font-semibold text-slate-900 mb-2">Notas</h3>
                  <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-4 border border-slate-100">{rx.notes}</p>
                </div>
              )}

              <div className="border-t border-slate-200 pt-6 mt-6 flex gap-3">
                {rx.status === 'pending' && (
                  <button
                    onClick={handleConsume}
                    className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
                  >
                    Marcar como consumida
                  </button>
                )}
                <button
                  onClick={handleDownloadPdf}
                  className="border-2 border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-100 transition-colors"
                >
                  Descargar PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
