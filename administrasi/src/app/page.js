'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { UserGroupIcon, CalendarIcon, CheckCircleIcon, EyeIcon, TrashIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import Layout from '@/app/components/Layout';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    scheduledAppointments: 0,
    completedAppointments: 0,
    previousPeriodPatients: 0,
    previousPeriodScheduled: 0,
    previousPeriodCompleted: 0
  });
  const [recentPatients, setRecentPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch dashboard stats
      const statsResponse = await fetch('/api/dashboard/stats');
      const statsData = await statsResponse.json();
      
      // Fetch recent patients
      const patientsResponse = await fetch('/api/patients?limit=5');
      const patientsData = await patientsResponse.json();
      
      setStats(statsData);
      setRecentPatients(patientsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePatient = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus pasien ini?')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/patients/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Gagal menghapus pasien');
      }
      
      toast.success('Pasien berhasil dihapus');
      // Refresh the dashboard data
      fetchDashboardData();
    } catch (error) {
      console.error('Error deleting patient:', error);
      toast.error(error.message || 'Gagal menghapus pasien');
    }
  };

  if (loading) {
    return (
      <Layout title="Dashboard">
        <div className="text-center py-20">
          <div className="w-16 h-16 border-4 border-[#4ade80] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-500">Memuat data dashboard...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Total Patients Card */}
        <div className="bg-green-50 rounded-xl p-6 shadow-sm flex flex-col">
          <div className="p-3 bg-green-100 rounded-full w-fit mb-4">
            <UserGroupIcon className="h-6 w-6 text-green-600" />
          </div>
          <h2 className="text-lg font-medium text-gray-700">Total Pasien</h2>
          <p className="text-3xl font-bold mt-2">{stats.totalPatients}</p>
          <p className="text-sm text-gray-500 mt-1">
            Periode sebelumnya: {stats.previousPeriodPatients}
          </p>
        </div>

        {/* Scheduled Appointments Card */}
        <div className="bg-blue-50 rounded-xl p-6 shadow-sm flex flex-col">
          <div className="p-3 bg-blue-100 rounded-full w-fit mb-4">
            <CalendarIcon className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="text-lg font-medium text-gray-700">Janji Temu Terjadwal</h2>
          <p className="text-3xl font-bold mt-2">{stats.scheduledAppointments}</p>
          <p className="text-sm text-gray-500 mt-1">
            Periode sebelumnya: {stats.previousPeriodScheduled}
          </p>
        </div>

        {/* Completed Appointments Card */}
        <div className="bg-purple-50 rounded-xl p-6 shadow-sm flex flex-col">
          <div className="p-3 bg-purple-100 rounded-full w-fit mb-4">
            <CheckCircleIcon className="h-6 w-6 text-purple-600" />
          </div>
          <h2 className="text-lg font-medium text-gray-700">Janji Temu Selesai</h2>
          <p className="text-3xl font-bold mt-2">{stats.completedAppointments}</p>
          <p className="text-sm text-gray-500 mt-1">
            Periode sebelumnya: {stats.previousPeriodCompleted}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link href="/appointments/today" className="bg-white rounded-xl p-6 shadow-sm hover:bg-gray-50 transition-colors flex items-center">
          <div className="p-3 bg-blue-100 rounded-full mr-4">
            <CalendarIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-gray-900">Jadwal Hari Ini</h2>
            <p className="text-sm text-gray-500">Lihat janji temu untuk hari ini</p>
          </div>
        </Link>

        <Link href="/patients/register" className="bg-white rounded-xl p-6 shadow-sm hover:bg-gray-50 transition-colors flex items-center">
          <div className="p-3 bg-green-100 rounded-full mr-4">
            <UserGroupIcon className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-gray-900">Tambah Pasien</h2>
            <p className="text-sm text-gray-500">Daftarkan pasien baru ke sistem</p>
          </div>
        </Link>
      </div>

      {/* Recent Patients Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-medium text-gray-900">Pasien Terbaru</h2>
          <Link href="/patients" className="text-green-600 hover:text-green-700 text-sm font-medium">
            Lihat Semua
          </Link>
        </div>

        {recentPatients.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Belum ada pasien terdaftar</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NAMA
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NIK
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    TANGGAL DAFTAR
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    AKSI
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {patient.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {patient.nik}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(patient.created_at).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex space-x-3">
                        {/* Link to create appointment if no active appointment exists */}
                        {!patient.has_active_appointment && (
                          <Link
                            href={`/appointments/new?patientId=${patient.id}`}
                            className="text-green-600 hover:text-green-900"
                          >
                            Buat Janji
                          </Link>
                        )}
                        
                        {/* View appointments link */}
                        <Link
                          href={`/appointments?patientId=${patient.id}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <span className="flex items-center">
                            <EyeIcon className="h-4 w-4 mr-1" />
                            Lihat Janji
                          </span>
                        </Link>
                        
                        {/* Delete button - only if patient doesn't have a completed appointment */}
                        <button
                          onClick={() => handleDeletePatient(patient.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <span className="flex items-center">
                            <TrashIcon className="h-4 w-4 mr-1" />
                            Hapus
                          </span>
                        </button>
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
