'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Layout from '../../components/Layout';
import toast from 'react-hot-toast';

export default function CreateMedicalRecordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get('appointment_id');
  
  const [appointment, setAppointment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    complaint: '',
    diagnosis: '',
    notes: ''
  });
  
  useEffect(() => {
    if (!appointmentId) {
      toast.error('ID Janji Temu diperlukan');
      router.push('/appointments');
      return;
    }
    
    const fetchAppointment = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/appointments/${appointmentId}`);
        if (!response.ok) throw new Error('Failed to fetch appointment');
        
        const data = await response.json();
        setAppointment(data);
      } catch (error) {
        console.error('Error fetching appointment:', error);
        toast.error('Gagal memuat data janji temu');
        router.push('/appointments');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchAppointment();
  }, [appointmentId, router]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.complaint || !formData.diagnosis) {
      toast.error('Keluhan dan diagnosis wajib diisi');
      return;
    }
    
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/medical-records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          appointment_id: appointmentId,
          patient_id: appointment.patient_id,
          ...formData
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Gagal membuat rekam medis');
      }
      
      toast.success('Rekam medis berhasil dibuat');
      router.push(`/medical-records/${data.id}`);
    } catch (error) {
      console.error('Error creating medical record:', error);
      toast.error(error.message || 'Terjadi kesalahan saat membuat rekam medis');
    } finally {
      setIsSaving(false);
    }
  };
  
  return (
    <Layout title="Buat Rekam Medis">
      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : appointment ? (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Informasi Pasien
            </h3>
          </div>
          
          <div className="px-4 py-5 sm:p-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Nama Pasien</dt>
                <dd className="mt-1 text-sm text-gray-900">{appointment.patient_name}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">NIK</dt>
                <dd className="mt-1 text-sm text-gray-900">{appointment.nik}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Tanggal Janji</dt>
                <dd className="mt-1 text-sm text-gray-900">{appointment.appointment_date}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Jam</dt>
                <dd className="mt-1 text-sm text-gray-900">{appointment.appointment_time}</dd>
              </div>
            </dl>
          </div>
          
          <div className="px-4 py-5 sm:px-6 border-t border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Form Rekam Medis
            </h3>
          </div>
          
          <form onSubmit={handleSubmit} className="px-4 py-5 sm:p-6">
            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
              <div className="sm:col-span-6">
                <label htmlFor="complaint" className="block text-sm font-medium text-gray-700">
                  Keluhan <span className="text-red-500">*</span>
                </label>
                <div className="mt-1">
                  <textarea
                    id="complaint"
                    name="complaint"
                    rows={3}
                    className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border border-gray-300 rounded-md"
                    value={formData.complaint}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              
              <div className="sm:col-span-6">
                <label htmlFor="diagnosis" className="block text-sm font-medium text-gray-700">
                  Diagnosis <span className="text-red-500">*</span>
                </label>
                <div className="mt-1">
                  <textarea
                    id="diagnosis"
                    name="diagnosis"
                    rows={3}
                    className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border border-gray-300 rounded-md"
                    value={formData.diagnosis}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              
              <div className="sm:col-span-6">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                  Catatan Tambahan
                </label>
                <div className="mt-1">
                  <textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border border-gray-300 rounded-md"
                    value={formData.notes}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                onClick={() => router.back()}
                disabled={isSaving}
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-green-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-400"
                disabled={isSaving}
              >
                {isSaving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6 text-center">
          <p className="text-gray-500">Janji temu tidak ditemukan</p>
        </div>
      )}
    </Layout>
  );
} 