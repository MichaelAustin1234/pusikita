'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import Layout from '@/app/components/Layout';
import BackButton from '@/app/components/BackButton';

export default function NewAppointment() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientId = searchParams.get('patientId');

  const [loading, setLoading] = useState(false);
  const [patient, setPatient] = useState(null);
  const [availableTimes] = useState([
    '08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'
  ]);

  useEffect(() => {
    if (patientId) {
      fetchPatientData();
    }
  }, [patientId]);

  const fetchPatientData = async () => {
    try {
      const response = await fetch(`/api/patients/${patientId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch patient data');
      }
      const data = await response.json();
      setPatient(data);
    } catch (error) {
      toast.error('Gagal memuat data pasien');
      console.error(error);
      router.push('/patients');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const data = {
      patient_id: patientId,
      appointment_date: formData.get('appointment_date'),
      appointment_time: formData.get('appointment_time'),
      notes: formData.get('notes')
    };

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create appointment');
      }

      toast.success('Janji temu berhasil dibuat');
      router.push('/appointments');
    } catch (error) {
      toast.error('Gagal membuat janji temu');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!patient && patientId) {
    return (
      <Layout title="Memuat Data...">
        <div className="text-center py-8">
          <div className="w-16 h-16 border-4 border-[#4ade80] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-500">Memuat data pasien...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Buat Janji Temu Baru">
      <div className="mb-6">
        <BackButton 
          href={patientId ? `/patients` : '/appointments'} 
          label={patientId ? "Kembali ke Daftar Pasien" : "Kembali ke Daftar Janji"} 
        />
      </div>
      
      <div className="max-w-2xl mx-auto">
        <div className="card">
          <h1 className="text-xl font-semibold text-gray-900 mb-6">Buat Janji Temu Baru</h1>
          
          {patient && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h2 className="font-medium text-gray-900 mb-2">Data Pasien</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Nama:</span>
                  <p className="font-medium">{patient.name}</p>
                </div>
                <div>
                  <span className="text-gray-500">NIK:</span>
                  <p className="font-medium">{patient.nik}</p>
                </div>
              </div>
            </div>
          )}

          {!patientId && (
            <div className="mb-6 p-4 bg-yellow-50 rounded-lg border border-yellow-100">
              <p className="text-sm text-yellow-700">
                Anda perlu memilih pasien terlebih dahulu sebelum membuat janji temu.
                <br />
                <a href="/patients" className="text-[#4ade80] hover:underline font-medium">
                  Klik di sini untuk memilih pasien
                </a>
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="appointment_date" className="block text-sm font-medium text-gray-700">
                Tanggal Janji
              </label>
              <input
                type="date"
                name="appointment_date"
                id="appointment_date"
                required
                min={new Date().toISOString().split('T')[0]}
                className="input-field mt-1"
              />
            </div>

            <div>
              <label htmlFor="appointment_time" className="block text-sm font-medium text-gray-700">
                Waktu Janji
              </label>
              <select
                name="appointment_time"
                id="appointment_time"
                required
                className="input-field mt-1"
              >
                <option value="">Pilih waktu</option>
                {availableTimes.map((time) => (
                  <option key={time} value={time}>
                    {time} WIB
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                Catatan (Opsional)
              </label>
              <textarea
                name="notes"
                id="notes"
                rows={3}
                className="input-field mt-1"
                placeholder="Tambahkan catatan jika diperlukan"
              />
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading || !patientId}
                className="btn-primary disabled:opacity-50"
              >
                {loading ? 'Membuat Janji...' : 'Buat Janji'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
} 