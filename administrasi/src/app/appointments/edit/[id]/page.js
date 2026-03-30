'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Layout from '@/app/components/Layout';
import BackButton from '@/app/components/BackButton';

export default function EditAppointment() {
  const params = useParams();
  const router = useRouter();
  const appointmentId = params.id;
  
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    appointment_date: '',
    appointment_time: '',
    notes: ''
  });

  useEffect(() => {
    fetchAppointment();
  }, [appointmentId]);

  const fetchAppointment = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/appointments/${appointmentId}`);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Gagal mengambil data janji temu');
      }
      
      const data = await response.json();
      setAppointment(data);
      
      // Format date for input field (YYYY-MM-DD)
      const date = new Date(data.appointment_date);
      const formattedDate = date.toISOString().split('T')[0];
      
      setFormData({
        appointment_date: formattedDate,
        appointment_time: data.appointment_time,
        notes: data.notes || ''
      });
    } catch (error) {
      console.error('Error fetching appointment:', error);
      toast.error(error.message || 'Gagal mengambil data janji temu');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.appointment_date || !formData.appointment_time) {
      toast.error('Tanggal dan waktu harus diisi');
      return;
    }
    
    try {
      setSaving(true);
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Gagal memperbarui janji temu');
      }
      
      toast.success('Janji temu berhasil diperbarui');
      router.push('/appointments');
    } catch (error) {
      console.error('Error updating appointment:', error);
      toast.error(error.message || 'Gagal memperbarui janji temu');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Edit Janji Temu">
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-t-green-500 border-green-200 rounded-full animate-spin mx-auto"></div>
          <p className="mt-3 text-gray-500">Memuat data janji temu...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Edit Janji Temu">
      <div className="mb-6">
        <BackButton href="/appointments" label="Kembali ke Daftar Janji Temu" />
        <h1 className="text-2xl font-semibold text-gray-900 mt-4">Edit Janji Temu</h1>
        <p className="text-gray-600">Perbarui jadwal kunjungan pasien</p>
      </div>
      
      <div className="bg-white shadow-sm rounded-lg p-6">
        <div className="mb-6">
          <h2 className="text-lg font-medium text-gray-900">Informasi Pasien</h2>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Nama Pasien</p>
              <p className="text-gray-900 font-medium">{appointment?.patient_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">NIK</p>
              <p className="text-gray-900">{appointment?.nik}</p>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Jadwal Janji Temu</h2>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="appointment_date" className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal
                </label>
                <input
                  type="date"
                  id="appointment_date"
                  name="appointment_date"
                  value={formData.appointment_date}
                  onChange={handleChange}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="appointment_time" className="block text-sm font-medium text-gray-700 mb-1">
                  Waktu
                </label>
                <input
                  type="time"
                  id="appointment_time"
                  name="appointment_time"
                  value={formData.appointment_time}
                  onChange={handleChange}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
            </div>
            
            <div className="mt-6">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Catatan (opsional)
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Catatan tambahan untuk janji temu ini"
              />
            </div>
          </div>
          
          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={() => router.push('/appointments')}
              className="mr-4 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
} 