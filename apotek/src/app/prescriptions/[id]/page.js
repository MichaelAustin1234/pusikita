'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '../../components/Layout';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

export default function PrescriptionDetailPage({ params }) {
  const router = useRouter();
  const { id } = params;
  const [prescription, setPrescription] = useState(null);
  const [prescriptionItems, setPrescriptionItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchPrescriptionDetail();
    }
  }, [id]);

  const fetchPrescriptionDetail = async () => {
    setIsLoading(true);
    try {
      // Fetch prescription details
      const prescriptionRes = await fetch(`/api/prescriptions/${id}`);
      if (!prescriptionRes.ok) throw new Error('Failed to fetch prescription details');
      const prescriptionData = await prescriptionRes.json();
      setPrescription(prescriptionData);
      
      // Fetch prescription items
      const itemsRes = await fetch(`/api/prescriptions/${id}/items`);
      if (!itemsRes.ok) throw new Error('Failed to fetch prescription items');
      const itemsData = await itemsRes.json();
      setPrescriptionItems(itemsData);
    } catch (error) {
      console.error('Error fetching prescription details:', error);
      toast.error('Gagal memuat detail resep');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      const response = await fetch(`/api/prescriptions/${id}/approve`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }
      
      toast.success('Resep disetujui dan stok obat diperbarui');
      fetchPrescriptionDetail();
    } catch (error) {
      console.error('Error approving prescription:', error);
      toast.error(error.message || 'Gagal menyetujui resep');
    }
  };
  
  const handleReject = async () => {
    try {
      const response = await fetch(`/api/prescriptions/${id}/reject`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }
      
      toast.success('Resep ditolak');
      fetchPrescriptionDetail();
    } catch (error) {
      console.error('Error rejecting prescription:', error);
      toast.error(error.message || 'Gagal menolak resep');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="mr-1.5 h-4 w-4" />
            Disetujui
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            <XCircleIcon className="mr-1.5 h-4 w-4" />
            Ditolak
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
            Menunggu
          </span>
        );
    }
  };

  return (
    <Layout title="Detail Resep">
      <div className="mb-6">
        <button 
          onClick={() => router.back()}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Kembali
        </button>
      </div>
      
      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : prescription ? (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
            <div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Detail Resep #{prescription.id}</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Dibuat pada {new Date(prescription.created_at).toLocaleDateString()} {new Date(prescription.created_at).toLocaleTimeString()}
              </p>
            </div>
            <div>
              {getStatusBadge(prescription.status)}
            </div>
          </div>
          
          <div className="border-t border-gray-200">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Nama Pasien</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{prescription.patient_name}</dd>
              </div>
              <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Dokter</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{prescription.doctor_name}</dd>
              </div>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Diagnosis</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{prescription.diagnosis || '-'}</dd>
              </div>
              <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Catatan</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{prescription.notes || '-'}</dd>
              </div>
            </dl>
          </div>
          
          {/* Medicines List */}
          <div className="px-4 py-5 sm:px-6 border-t border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Daftar Obat</h3>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nama Obat
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dosis
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Jumlah
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aturan Pakai
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status Stok
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {prescriptionItems.length > 0 ? (
                    prescriptionItems.map((item) => (
                      <tr key={item.id} className={item.is_available ? '' : 'bg-red-50'}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{item.medicine_name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{item.dosage || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{item.quantity} {item.medicine_unit}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-500">{item.instructions || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          {item.is_available ? (
                            <span className="text-green-600">Tersedia</span>
                          ) : (
                            <span className="text-red-600">Stok Tidak Cukup</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                        Tidak ada data obat dalam resep ini
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Action Buttons */}
          {prescription.status === 'pending' && (
            <div className="px-4 py-5 sm:px-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={handleReject}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Tolak Resep
              </button>
              <button
                onClick={handleApprove}
                disabled={prescriptionItems.some(item => !item.is_available)}
                className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white ${
                  prescriptionItems.some(item => !item.is_available)
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500'
                }`}
              >
                Setujui Resep
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6 text-center text-gray-500">
          Resep tidak ditemukan
        </div>
      )}
    </Layout>
  );
} 