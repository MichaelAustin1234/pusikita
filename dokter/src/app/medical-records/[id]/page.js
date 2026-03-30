'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '../../components/Layout';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { 
  PencilIcon, 
  CheckCircleIcon, 
  DocumentPlusIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PlusCircleIcon,
  ClockIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

export default function MedicalRecordPage({ params }) {
  const recordId = params.id;
  const router = useRouter();
  
  const [record, setRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [prescriptionSection, setPrescriptionSection] = useState(true);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loadingPrescriptions, setLoadingPrescriptions] = useState(false);
  
  const [formData, setFormData] = useState({
    complaint: '',
    diagnosis: '',
    notes: ''
  });
  
  useEffect(() => {
    const fetchMedicalRecord = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/medical-records/${recordId}`);
        if (!response.ok) throw new Error('Failed to fetch medical record');
        
        const data = await response.json();
        setRecord(data);
        setFormData({
          complaint: data.complaint || '',
          diagnosis: data.diagnosis || '',
          notes: data.notes || ''
        });
      } catch (error) {
        console.error('Error fetching medical record:', error);
        toast.error('Gagal memuat data rekam medis');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchMedicalRecord();
  }, [recordId]);

  useEffect(() => {
    if (record) {
      fetchPrescriptions();
    }
  }, [record]);
  
  const fetchPrescriptions = async () => {
    if (!record) return;
    
    setLoadingPrescriptions(true);
    try {
      const response = await fetch(`/api/prescriptions?medical_record_id=${recordId}`);
      if (!response.ok) throw new Error('Failed to fetch prescriptions');
      
      const data = await response.json();
      setPrescriptions(data);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      toast.error('Gagal memuat data resep');
    } finally {
      setLoadingPrescriptions(false);
    }
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy');
    } catch (error) {
      return dateString;
    }
  };
  
  const formatTime = (timeString) => {
    try {
      return format(new Date(`2000-01-01T${timeString}`), 'HH:mm');
    } catch (error) {
      return timeString;
    }
  };
  
  const handleSave = async () => {
    if (!formData.complaint || !formData.diagnosis) {
      toast.error('Keluhan dan diagnosis wajib diisi');
      return;
    }
    
    setIsSaving(true);
    
    try {
      const response = await fetch(`/api/medical-records/${recordId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Gagal memperbarui rekam medis');
      }
      
      // Update record data
      setRecord(prev => ({ ...prev, ...formData }));
      setIsEditing(false);
      toast.success('Rekam medis berhasil diperbarui');
    } catch (error) {
      console.error('Error updating medical record:', error);
      toast.error(error.message || 'Terjadi kesalahan saat memperbarui rekam medis');
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleComplete = async () => {
    if (window.confirm('Apakah Anda yakin ingin menyelesaikan pemeriksaan ini?')) {
      setIsCompleting(true);
      
      try {
        const response = await fetch(`/api/medical-records/${recordId}`, {
          method: 'PATCH'
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.message || 'Gagal menyelesaikan pemeriksaan');
        }
        
        toast.success('Pemeriksaan berhasil diselesaikan');
        // Refresh record data
        const recordResponse = await fetch(`/api/medical-records/${recordId}`);
        if (recordResponse.ok) {
          const recordData = await recordResponse.json();
          setRecord(recordData);
        }
      } catch (error) {
        console.error('Error completing examination:', error);
        toast.error(error.message || 'Terjadi kesalahan saat menyelesaikan pemeriksaan');
      } finally {
        setIsCompleting(false);
      }
    }
  };
  
  const handleAddPrescription = () => {
    router.push(`/prescriptions/create?medical_record_id=${recordId}`);
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <ClockIcon className="mr-1 h-3 w-3" />
            Menunggu
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckIcon className="mr-1 h-3 w-3" />
            Disetujui
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XMarkIcon className="mr-1 h-3 w-3" />
            Ditolak
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };
  
  return (
    <Layout title="Detail Rekam Medis">
      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : record ? (
        <div className="space-y-6">
          {/* Patient Information */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Informasi Pasien
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Detail pasien dan janji temu
                </p>
              </div>
              
              <div className="flex space-x-3">
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    <PencilIcon className="h-4 w-4 mr-1" />
                    Edit
                  </button>
                )}
                
                {record.status !== 'completed' && !isEditing && (
                  <button
                    onClick={handleComplete}
                    disabled={isCompleting}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <CheckCircleIcon className="h-4 w-4 mr-1" />
                    {isCompleting ? 'Memproses...' : 'Selesai'}
                  </button>
                )}
              </div>
            </div>
            
            <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
              <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Nama Pasien</dt>
                  <dd className="mt-1 text-sm text-gray-900">{record.patient_name}</dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">NIK</dt>
                  <dd className="mt-1 text-sm text-gray-900">{record.patient_nik}</dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Tanggal Janji</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formatDate(record.appointment_date)}</dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Jam</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formatTime(record.appointment_time)}</dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Dokter</dt>
                  <dd className="mt-1 text-sm text-gray-900">{record.doctor_name}</dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Tanggal Pemeriksaan</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formatDate(record.created_at)}</dd>
                </div>
              </dl>
            </div>
          </div>
          
          {/* Medical Record */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Rekam Medis
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Detail pemeriksaan dan diagnosa
              </p>
            </div>
            
            <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
              {isEditing ? (
                <div className="space-y-6">
                  <div>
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
                  
                  <div>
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
                  
                  <div>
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
                  
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={isSaving}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                      {isSaving ? 'Menyimpan...' : 'Simpan'}
                    </button>
                  </div>
                </div>
              ) : (
                <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-1">
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Keluhan</dt>
                    <dd className="mt-1 text-sm text-gray-900 whitespace-pre-line">{record.complaint}</dd>
                  </div>
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Diagnosis</dt>
                    <dd className="mt-1 text-sm text-gray-900 whitespace-pre-line">{record.diagnosis}</dd>
                  </div>
                  {record.notes && (
                    <div className="sm:col-span-1">
                      <dt className="text-sm font-medium text-gray-500">Catatan Tambahan</dt>
                      <dd className="mt-1 text-sm text-gray-900 whitespace-pre-line">{record.notes}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </div>
          
          {/* Prescriptions */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 flex items-center justify-between">
              <button
                onClick={() => setPrescriptionSection(!prescriptionSection)}
                className="flex items-center text-lg font-medium text-gray-900 focus:outline-none"
              >
                Resep Obat
                {prescriptionSection ? (
                  <ChevronUpIcon className="ml-2 h-5 w-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="ml-2 h-5 w-5 text-gray-500" />
                )}
              </button>
              
              <button
                onClick={handleAddPrescription}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <PlusCircleIcon className="h-4 w-4 mr-1" />
                Tambah Resep
              </button>
            </div>
            
            {prescriptionSection && (
              <div className="border-t border-gray-200">
                {loadingPrescriptions ? (
                  <div className="h-24 flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : prescriptions.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jumlah Obat</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {prescriptions.map((prescription) => (
                          <tr key={prescription.id}>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">#{prescription.id}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {formatDate(prescription.created_at)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {prescription.items_count || prescription.items?.length || 0} item
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {getStatusBadge(prescription.status)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                onClick={() => router.push(`/prescriptions/${prescription.id}`)}
                                className="text-green-600 hover:text-green-900"
                              >
                                Detail
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="px-4 py-5 text-center text-sm text-gray-500">
                    Belum ada resep untuk rekam medis ini
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6 text-center">
          <p className="text-gray-500">Rekam medis tidak ditemukan</p>
        </div>
      )}
    </Layout>
  );
} 