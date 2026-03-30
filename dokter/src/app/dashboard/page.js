'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '../components/Layout';
import { ArrowUpIcon, DocumentIcon, ClipboardIcon, ChevronLeftIcon, ChevronRightIcon, FunnelIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function Dashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    pendingAppointments: 0,
    medicalRecordsToday: 0,
    prescriptionsToday: 0
  });
  
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const ITEMS_PER_PAGE = 5;

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch today's appointments
        const appointmentsRes = await fetch('/api/appointments/today');
        if (!appointmentsRes.ok) throw new Error('Failed to fetch appointments');
        const appointmentsData = await appointmentsRes.json();
        setAppointments(appointmentsData);
        
        // Fetch dashboard statistics
        const statsRes = await fetch('/api/dashboard/stats');
        if (!statsRes.ok) throw new Error('Failed to fetch statistics');
        const statsData = await statsRes.json();
        setStats(statsData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        toast.error('Gagal memuat data dashboard');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const filteredAppointments = appointments.filter(appointment => {
    if (statusFilter === 'all') return true;
    return appointment.status === statusFilter;
  });
  
  const totalPages = Math.ceil(filteredAppointments.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const displayedAppointments = filteredAppointments.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };
  
  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };
  
  const showAllAppointments = () => {
    router.push('/appointments');
  };

  return (
    <Layout title="Dashboard Dokter">
      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <StatsCard 
              title="Janji Temu Hari Ini" 
              value={stats.todayAppointments} 
              subtitle={`Menunggu periksa: ${stats.pendingAppointments}`}
              icon={<ClipboardIcon className="h-10 w-10 text-green-500" />}
              trend="up"
            />
            <StatsCard 
              title="Rekam Medis Hari Ini" 
              value={stats.medicalRecordsToday} 
              icon={<DocumentIcon className="h-10 w-10 text-blue-500" />}
              trend="up"
            />
            <StatsCard 
              title="Resep Hari Ini" 
              value={stats.prescriptionsToday} 
              icon={<ClipboardIcon className="h-10 w-10 text-purple-500" />}
              trend="up"
            />
          </div>
          
          {/* Appointments Table */}
          <div className="bg-white shadow rounded-lg overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium leading-6 text-gray-900">
                Janji Temu Hari Ini
              </h3>
              
              <div className="flex items-center space-x-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500"
                >
                  <option value="all">Semua Status</option>
                  <option value="scheduled">Menunggu</option>
                  <option value="in_progress">Sedang Diperiksa</option>
                  <option value="completed">Selesai</option>
                </select>
                <div className="bg-gray-100 p-1 rounded-md">
                  <FunnelIcon className="h-5 w-5 text-gray-500" />
                </div>
              </div>
            </div>
            <div className="px-4 py-2">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                        Pasien
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                        Jam
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {displayedAppointments.length > 0 ? (
                      displayedAppointments.map((appointment) => (
                        <tr key={appointment.id}>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-base font-medium text-gray-900">{appointment.patient_name}</div>
                            <div className="text-sm text-gray-500">NIK: {appointment.nik}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-base text-gray-900">{appointment.appointment_time}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
                              appointment.status === 'completed' 
                                ? 'bg-green-100 text-green-800' 
                                : appointment.status === 'in_progress' 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {appointment.status === 'completed' 
                                ? 'Selesai' 
                                : appointment.status === 'in_progress' 
                                ? 'Sedang Diperiksa' 
                                : 'Menunggu'}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-right text-base font-medium">
                            {appointment.status === 'scheduled' && (
                              <button 
                                onClick={() => window.location.href = `/medical-records/create?appointment_id=${appointment.id}`}
                                className="text-green-600 hover:text-green-900 ml-2 text-base"
                              >
                                Mulai Periksa
                              </button>
                            )}
                            {appointment.status === 'in_progress' && (
                              <button 
                                onClick={() => window.location.href = `/medical-records/${appointment.medical_record_id}`}
                                className="text-blue-600 hover:text-blue-900 ml-2 text-base"
                              >
                                Lanjutkan
                              </button>
                            )}
                            {appointment.status === 'completed' && (
                              <button 
                                onClick={() => window.location.href = `/medical-records/${appointment.medical_record_id}`}
                                className="text-gray-600 hover:text-gray-900 ml-2 text-base"
                              >
                                Lihat
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-5 text-center text-base text-gray-500">
                          {statusFilter !== 'all' 
                            ? `Tidak ada janji temu dengan status "${statusFilter === 'scheduled' ? 'Menunggu' : statusFilter === 'in_progress' ? 'Sedang Diperiksa' : 'Selesai'}"`
                            : 'Tidak ada janji temu untuk hari ini'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination controls */}
              {filteredAppointments.length > ITEMS_PER_PAGE && (
                <div className="px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                      className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                        currentPage === 1 ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      Sebelumnya
                    </button>
                    <button
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                      className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                        currentPage === totalPages ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      Berikutnya
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Menampilkan <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">
                          {Math.min(startIndex + ITEMS_PER_PAGE, filteredAppointments.length)}
                        </span> dari <span className="font-medium">{filteredAppointments.length}</span> janji temu
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                        <button
                          onClick={goToPreviousPage}
                          disabled={currentPage === 1}
                          className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 text-sm font-medium ${
                            currentPage === 1 ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          <span className="sr-only">Previous</span>
                          <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                        {Array.from({ length: totalPages }).map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentPage(index + 1)}
                            className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${
                              currentPage === index + 1
                                ? 'bg-green-50 text-green-600 border-green-500'
                                : 'bg-white text-gray-500 hover:bg-gray-50'
                            }`}
                          >
                            {index + 1}
                          </button>
                        ))}
                        <button
                          onClick={goToNextPage}
                          disabled={currentPage === totalPages}
                          className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 text-sm font-medium ${
                            currentPage === totalPages ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          <span className="sr-only">Next</span>
                          <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
                
              {/* View all button if more than 5 appointments */}
              {filteredAppointments.length > ITEMS_PER_PAGE && (
                <div className="px-4 py-3 text-center">
                  <Link href="/dashboard" className="text-sm font-medium text-green-600 hover:text-green-500">
                    {totalPages > 1 ? 'Halaman berikutnya' : ''}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}

function StatsCard({ title, value, subtitle, icon, trend }) {
  return (
    <div className="bg-white rounded-lg shadow px-6 py-5">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          {icon}
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-base font-medium text-gray-500 truncate">{title}</dt>
            <dd className="flex items-baseline">
              <div className="text-2xl font-semibold text-gray-900">{value}</div>
              {trend === 'up' && (
                <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                  <ArrowUpIcon className="self-center flex-shrink-0 h-5 w-5 text-green-500" aria-hidden="true" />
                  <span className="sr-only">Meningkat</span>
                </div>
              )}
            </dd>
            {subtitle && (
              <dd className="mt-1 text-sm text-gray-500">{subtitle}</dd>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
} 