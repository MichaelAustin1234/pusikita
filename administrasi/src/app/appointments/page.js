'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  CalendarIcon, 
  MagnifyingGlassIcon, 
  PencilIcon, 
  TrashIcon 
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import Layout from '@/app/components/Layout';
import BackButton from '@/app/components/BackButton';

export default function AppointmentsList() {
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get('status');
  const patientIdFilter = searchParams.get('patientId');
  
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [statusSelected, setStatusSelected] = useState(statusFilter || 'all');

  useEffect(() => {
    fetchAppointments();
  }, [statusSelected, patientIdFilter]);

  useEffect(() => {
    filterAppointments();
  }, [searchQuery, appointments]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      let url = '/api/appointments';
      
      // Build query params
      const params = new URLSearchParams();
      if (statusSelected && statusSelected !== 'all') {
        params.append('status', statusSelected);
      }
      if (patientIdFilter) {
        params.append('patientId', patientIdFilter);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch appointments');
      }
      
      const data = await response.json();
      setAppointments(data);
      filterAppointments(data, searchQuery);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Gagal memuat data janji temu');
    } finally {
      setLoading(false);
    }
  };

  const filterAppointments = (data = appointments, query = searchQuery) => {
    if (!query.trim()) {
      setFilteredAppointments(data);
      return;
    }
    
    const lowercaseQuery = query.toLowerCase();
    const filtered = data.filter(appointment => 
      appointment.patient_name.toLowerCase().includes(lowercaseQuery) ||
      appointment.appointment_date.includes(lowercaseQuery) ||
      (appointment.notes && appointment.notes.toLowerCase().includes(lowercaseQuery))
    );
    
    setFilteredAppointments(filtered);
  };

  const handleStatusChange = (status) => {
    setStatusSelected(status);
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
      fetchAppointments();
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

  // Get page title based on filters
  const getPageTitle = () => {
    if (patientIdFilter) {
      return 'Janji Temu Pasien';
    }
    
    if (statusSelected === 'scheduled') {
      return 'Janji Temu Terjadwal';
    } else if (statusSelected === 'completed') {
      return 'Janji Temu Selesai';
    } else {
      return 'Semua Janji Temu';
    }
  };

  return (
    <Layout title={getPageTitle()}>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <BackButton href="/" label="Kembali ke Dashboard" />
          <h1 className="text-2xl font-semibold text-gray-900 mt-4">{getPageTitle()}</h1>
          <p className="text-gray-600">Kelola jadwal kunjungan pasien</p>
        </div>
        
        {!patientIdFilter && (
          <Link 
            href="/appointments/new"
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
          >
            <CalendarIcon className="h-5 w-5 mr-2" />
            <span>Buat Janji Temu</span>
          </Link>
        )}
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        {/* Filter and search */}
        <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex space-x-2">
            <button
              onClick={() => handleStatusChange('all')}
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                statusSelected === 'all'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => handleStatusChange('scheduled')}
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                statusSelected === 'scheduled'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              Terjadwal
            </button>
            <button
              onClick={() => handleStatusChange('completed')}
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                statusSelected === 'completed'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              Selesai
            </button>
          </div>
          
          <div className="relative w-full sm:w-auto max-w-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Cari pasien atau tanggal..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-t-green-500 border-green-200 rounded-full animate-spin mx-auto"></div>
            <p className="mt-3 text-gray-500">Memuat data janji temu...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {searchQuery 
                ? 'Tidak ada janji temu yang sesuai dengan pencarian' 
                : patientIdFilter 
                  ? 'Pasien belum memiliki janji temu'
                  : 'Belum ada janji temu'}
            </p>
            {!patientIdFilter && (
              <Link 
                href="/appointments/new" 
                className="mt-4 inline-block px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Buat Janji Temu Baru
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nama Pasien
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Waktu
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
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {appointment.patient_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(appointment.appointment_date).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appointment.appointment_time}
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
} 