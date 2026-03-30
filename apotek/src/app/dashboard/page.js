'use client';

import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { BeakerIcon, DocumentTextIcon, CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalMedicines: 0,
    lowStockMedicines: 0,
    pendingPrescriptions: 0,
    completedPrescriptions: 0
  });
  
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('pending');
  const ITEMS_PER_PAGE = 5;

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch pending prescriptions
        const prescriptionsRes = await fetch('/api/prescriptions?status=pending');
        if (!prescriptionsRes.ok) throw new Error('Failed to fetch prescriptions');
        const prescriptionsData = await prescriptionsRes.json();
        setPrescriptions(prescriptionsData);
        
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

  const filteredPrescriptions = prescriptions.filter(prescription => {
    if (statusFilter === 'all') return true;
    return prescription.status === statusFilter;
  });
  
  const totalPages = Math.ceil(filteredPrescriptions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const displayedPrescriptions = filteredPrescriptions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  
  const handleApprove = async (id) => {
    try {
      const response = await fetch(`/api/prescriptions/${id}/approve`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }
      
      toast.success('Resep disetujui');
      
      // Reload the data
      const prescriptionsRes = await fetch('/api/prescriptions?status=pending');
      const prescriptionsData = await prescriptionsRes.json();
      setPrescriptions(prescriptionsData);
      
      // Refresh stats
      const statsRes = await fetch('/api/dashboard/stats');
      const statsData = await statsRes.json();
      setStats(statsData);
    } catch (error) {
      console.error('Error approving prescription:', error);
      toast.error(error.message || 'Gagal menyetujui resep');
    }
  };
  
  const handleReject = async (id) => {
    try {
      const response = await fetch(`/api/prescriptions/${id}/reject`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }
      
      toast.success('Resep ditolak');
      
      // Reload the data
      const prescriptionsRes = await fetch('/api/prescriptions?status=pending');
      const prescriptionsData = await prescriptionsRes.json();
      setPrescriptions(prescriptionsData);
      
      // Refresh stats
      const statsRes = await fetch('/api/dashboard/stats');
      const statsData = await statsRes.json();
      setStats(statsData);
    } catch (error) {
      console.error('Error rejecting prescription:', error);
      toast.error(error.message || 'Gagal menolak resep');
    }
  };

  return (
    <Layout title="Dashboard Apotek">
      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatsCard 
              title="Total Obat" 
              value={stats.totalMedicines} 
              icon={<BeakerIcon className="h-10 w-10 text-purple-500" />}
            />
            <StatsCard 
              title="Obat Stok Rendah" 
              value={stats.lowStockMedicines} 
              icon={<BeakerIcon className="h-10 w-10 text-orange-500" />}
            />
            <StatsCard 
              title="Resep Menunggu" 
              value={stats.pendingPrescriptions} 
              icon={<DocumentTextIcon className="h-10 w-10 text-blue-500" />}
            />
            <StatsCard 
              title="Resep Selesai" 
              value={stats.completedPrescriptions} 
              icon={<DocumentTextIcon className="h-10 w-10 text-green-500" />}
            />
          </div>
          
          {/* Prescriptions Table */}
          <div className="bg-white shadow rounded-lg overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium leading-6 text-gray-900">
                Resep Menunggu Persetujuan
              </h3>
              
              <div className="flex items-center space-x-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">Menunggu</option>
                  <option value="approved">Disetujui</option>
                  <option value="rejected">Ditolak</option>
                </select>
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
                        Dokter
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                        Tanggal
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
                    {displayedPrescriptions.length > 0 ? (
                      displayedPrescriptions.map((prescription) => (
                        <tr key={prescription.id}>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-base font-medium text-gray-900">{prescription.patient_name}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-base text-gray-900">{prescription.doctor_name}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-base text-gray-900">{new Date(prescription.created_at).toLocaleDateString()}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
                              prescription.status === 'approved' 
                                ? 'bg-green-100 text-green-800' 
                                : prescription.status === 'rejected' 
                                ? 'bg-red-100 text-red-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {prescription.status === 'approved' 
                                ? 'Disetujui' 
                                : prescription.status === 'rejected' 
                                ? 'Ditolak' 
                                : 'Menunggu'}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-right text-base font-medium">
                            <div className="flex justify-end space-x-2">
                              <button 
                                onClick={() => window.location.href = `/prescriptions/${prescription.id}`}
                                className="text-indigo-600 hover:text-indigo-900"
                              >
                                Detail
                              </button>
                              
                              {prescription.status === 'pending' && (
                                <>
                                  <button 
                                    onClick={() => handleApprove(prescription.id)}
                                    className="text-green-600 hover:text-green-900 ml-2"
                                  >
                                    Setujui
                                  </button>
                                  <button 
                                    onClick={() => handleReject(prescription.id)}
                                    className="text-red-600 hover:text-red-900 ml-2"
                                  >
                                    Tolak
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-5 text-center text-base text-gray-500">
                          {statusFilter !== 'all' 
                            ? `Tidak ada resep dengan status "${statusFilter === 'pending' ? 'Menunggu' : statusFilter === 'approved' ? 'Disetujui' : 'Ditolak'}"`
                            : 'Tidak ada resep yang perlu ditinjau'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination would go here if needed */}
              
              {filteredPrescriptions.length > ITEMS_PER_PAGE && (
                <div className="px-4 py-3 flex items-center justify-between border-t border-gray-200">
                  <div className="flex-1 flex justify-between">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                        currentPage === 1 ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      Sebelumnya
                    </button>
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                        currentPage === totalPages ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <a href="/medicines" className="bg-white rounded-xl p-6 shadow-sm hover:bg-gray-50 transition-colors flex items-center">
              <div className="p-3 bg-purple-100 rounded-full mr-4">
                <BeakerIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-lg font-medium text-gray-900">Kelola Obat</h2>
                <p className="text-sm text-gray-500">Tambah, edit, atau hapus data obat</p>
              </div>
            </a>

            <a href="/prescriptions" className="bg-white rounded-xl p-6 shadow-sm hover:bg-gray-50 transition-colors flex items-center">
              <div className="p-3 bg-blue-100 rounded-full mr-4">
                <DocumentTextIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-medium text-gray-900">Lihat Semua Resep</h2>
                <p className="text-sm text-gray-500">Lihat semua resep dari dokter</p>
              </div>
            </a>
          </div>
        </>
      )}
    </Layout>
  );
}

function StatsCard({ title, value, icon }) {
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
            </dd>
          </dl>
        </div>
      </div>
    </div>
  );
} 