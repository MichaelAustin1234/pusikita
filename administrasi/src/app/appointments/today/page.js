'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CalendarIcon, UserIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import Layout from '@/app/components/Layout';
import BackButton from '@/app/components/BackButton';

export default function TodayAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodayAppointments();
  }, []);

  const fetchTodayAppointments = async () => {
    try {
      setLoading(true);
      
      // Format today's date as YYYY-MM-DD
      const today = new Date().toISOString().split('T')[0];
      
      // Use date parameter to filter by exact date
      const response = await fetch(`/api/appointments/today`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch appointments');
      }
      
      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error('Error fetching today appointments:', error);
      toast.error('Gagal memuat data janji temu hari ini');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAppointment = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus janji temu ini?')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/appointments/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Gagal menghapus janji temu');
      }
      
      toast.success('Janji temu berhasil dihapus');
      fetchTodayAppointments();
    } catch (error) {
      console.error('Error deleting appointment:', error);
      toast.error(error.message);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'scheduled') {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          Terjadwal
        </span>
      );
    } else if (status === 'completed') {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Selesai
        </span>
      );
    } else {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          {status}
        </span>
      );
    }
  };

  const getCurrentTimeStatus = (appointmentTime) => {
    const now = new Date();
    const [hours, minutes] = appointmentTime.split(':').map(Number);
    const appointmentDate = new Date();
    appointmentDate.setHours(hours, minutes, 0, 0);
    
    const timeDiff = appointmentDate - now;
    const minutesDiff = Math.floor(timeDiff / 60000);
    
    if (minutesDiff > 30) {
      return { text: 'Akan Datang', color: 'text-gray-500' };
    } else if (minutesDiff > 0) {
      return { text: 'Segera', color: 'text-orange-500' };
    } else if (minutesDiff > -30) {
      return { text: 'Sedang Berlangsung', color: 'text-green-500 font-medium' };
    } else {
      return { text: 'Terlewat', color: 'text-red-500' };
    }
  };

  const formattedDate = new Date().toLocaleDateString('id-ID', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <Layout title="Jadwal Hari Ini">
      <div className="mb-6">
        <BackButton href="/" label="Kembali ke Dashboard" />
        <h1 className="text-2xl font-semibold text-gray-900 mt-4">
          Jadwal Hari Ini: {formattedDate}
        </h1>
        <p className="text-gray-600">Menampilkan janji temu untuk hari ini</p>
      </div>

      <div className="flex justify-end mb-4">
        <Link
          href="/appointments/new"
          className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
        >
          <CalendarIcon className="h-5 w-5 mr-2" />
          <span>Buat Janji Baru</span>
        </Link>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-t-green-500 border-green-200 rounded-full animate-spin mx-auto"></div>
            <p className="mt-3 text-gray-500">Memuat data janji temu hari ini...</p>
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto w-24 h-24 bg-gray-100 flex items-center justify-center rounded-full mb-4">
              <CalendarIcon className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">Tidak ada janji temu hari ini</h3>
            <p className="text-gray-500 mb-6">Belum ada jadwal janji temu yang dibuat untuk hari ini.</p>
            <Link 
              href="/appointments/new" 
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              <CalendarIcon className="h-5 w-5 mr-2" />
              <span>Buat Janji Temu</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Waktu
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pasien
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NIK
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Catatan
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {appointments.map((appointment) => {
                  const timeStatus = getCurrentTimeStatus(appointment.appointment_time);
                  return (
                    <tr key={appointment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {appointment.appointment_time}
                        </div>
                        <div className={`text-xs ${timeStatus.color}`}>
                          {timeStatus.text}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {appointment.patient_name}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {appointment.nik}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getStatusBadge(appointment.status)}
                      </td>
                      
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {appointment.notes || '-'}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-3">
                          {appointment.status === 'scheduled' && (
                            <>
                              <Link 
                                href={`/appointments/edit/${appointment.id}`}
                                className="text-indigo-600 hover:text-indigo-900"
                              >
                                <PencilIcon className="h-5 w-5" />
                              </Link>
                              <button
                                onClick={() => handleDeleteAppointment(appointment.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <TrashIcon className="h-5 w-5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
} 