'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import AuthGuard from '@/components/AuthGuard';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';

interface Item {
  name: string;
  dosage: string;
  quantity: number | '';
  instructions: string;
}

const emptyItem = (): Item => ({ name: '', dosage: '', quantity: '', instructions: '' });

export default function NewPrescription() {
  const [patients, setPatients] = useState<{ id: string; user: { name: string; email: string } }[]>([]);
  const [patientId, setPatientId] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<Item[]>([emptyItem()]);
  const [loading, setLoading] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const router = useRouter();

  const loadPatients = async () => {
    if (searchLoaded) return;
    try {
      const { data } = await api.get('/patients');
      setPatients(data);
      setSearchLoaded(true);
    } catch {
      toast.error('Error al cargar pacientes');
    }
  };

  const addItem = () => setItems([...items, emptyItem()]);

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof Item, value: string | number) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!patientId) {
      toast.error('Selecciona un paciente');
      return;
    }
    if (items.some((i) => !i.name.trim())) {
      toast.error('Todos los items deben tener nombre');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        patientId,
        notes: notes || undefined,
        items: items.map((i) => ({
          name: i.name,
          dosage: i.dosage || undefined,
          quantity: i.quantity ? Number(i.quantity) : undefined,
          instructions: i.instructions || undefined,
        })),
      };

      await api.post('/prescriptions', payload);
      toast.success('Prescripcion creada exitosamente');
      router.push('/doctor/prescriptions');
    } catch {
      toast.error('Error al crear prescripcion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthGuard roles={['doctor']}>
      <Navbar />
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Nueva Prescripcion</h1>
            <p className="mt-1 text-sm text-slate-500">Completa los datos para crear una nueva prescripcion medica</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Paciente */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <label className="block text-sm font-semibold text-slate-900 mb-2">Paciente</label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                onFocus={loadPatients}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                required
              >
                <option value="">Seleccionar paciente...</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.user.name} ({p.user.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Items */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <label className="text-sm font-semibold text-slate-900">Medicamentos</label>
                <button
                  type="button"
                  onClick={addItem}
                  className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold transition-colors"
                >
                  + Agregar item
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={index} className="border-2 border-slate-200 rounded-xl p-5 relative bg-slate-50">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="absolute top-3 right-3 text-red-500 hover:text-red-700 text-sm font-semibold transition-colors"
                      >
                        Eliminar
                      </button>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nombre del medicamento *</label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => updateItem(index, 'name', e.target.value)}
                          className="w-full border-2 border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                          placeholder="Ej: Amoxicilina 500mg"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Dosis</label>
                        <input
                          type="text"
                          value={item.dosage}
                          onChange={(e) => updateItem(index, 'dosage', e.target.value)}
                          className="w-full border-2 border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                          placeholder="Ej: 1 cada 8 horas"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Cantidad</label>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', e.target.value ? Number(e.target.value) : '')}
                          className="w-full border-2 border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                          placeholder="Ej: 21"
                          min="1"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Indicaciones</label>
                        <input
                          type="text"
                          value={item.instructions}
                          onChange={(e) => updateItem(index, 'instructions', e.target.value)}
                          className="w-full border-2 border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                          placeholder="Ej: Despues de comer"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notas */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <label className="block text-sm font-semibold text-slate-900 mb-2">Notas (opcional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                rows={3}
                placeholder="Observaciones adicionales..."
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 text-sm font-semibold disabled:opacity-50 transition-all duration-200 shadow-lg shadow-indigo-200"
              >
                {loading ? 'Creando...' : 'Crear Prescripcion'}
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className="border-2 border-slate-200 text-slate-700 px-8 py-3 rounded-xl text-sm font-semibold hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </AuthGuard>
  );
}
