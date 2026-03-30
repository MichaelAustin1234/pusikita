'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Layout from '../../components/Layout';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';

// Define the pharmacy service URL
const PHARMACY_SERVICE_URL = "http://localhost:5003";

export default function CreatePrescriptionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const medical_record_id = searchParams.get('medical_record_id');
  
  const [medicalRecord, setMedicalRecord] = useState(null);
  const [availableMedicines, setAvailableMedicines] = useState([]);
  const [isLoadingMedicalRecord, setIsLoadingMedicalRecord] = useState(true);
  const [isLoadingMedicines, setIsLoadingMedicines] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    medical_record_id: medical_record_id || '',
    notes: '',
    items: [createEmptyItem()]
  });
  
  useEffect(() => {
    if (medical_record_id) {
      fetchMedicalRecord(medical_record_id);
      fetchAvailableMedicines();
    } else {
      setIsLoadingMedicalRecord(false);
    }
  }, [medical_record_id]);
  
  const fetchMedicalRecord = async (id) => {
    setIsLoadingMedicalRecord(true);
    try {
      const response = await fetch(`/api/medical-records/${id}`);
      if (!response.ok) throw new Error('Failed to fetch medical record');
      
      const data = await response.json();
      setMedicalRecord(data);
    } catch (error) {
      console.error('Error fetching medical record:', error);
      toast.error('Gagal memuat data rekam medis');
    } finally {
      setIsLoadingMedicalRecord(false);
    }
  };
  
  const fetchAvailableMedicines = async () => {
    setIsLoadingMedicines(true);
    try {
      const response = await fetch(`${PHARMACY_SERVICE_URL}/api/medicines`);
      if (!response.ok) throw new Error('Failed to fetch available medicines');
      
      const data = await response.json();
      setAvailableMedicines(data);
    } catch (error) {
      console.error('Error fetching available medicines:', error);
      toast.error('Gagal memuat data obat yang tersedia');
      // Fallback to empty array
      setAvailableMedicines([]);
    } finally {
      setIsLoadingMedicines(false);
    }
  };
  
  function createEmptyItem() {
    return {
      medication_id: '',
      medication_name: '',
      dosage: '',
      frequency: '',
      duration: '',
      quantity: 1,
      notes: ''
    };
  }
  
  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, createEmptyItem()]
    });
  };
  
  const handleRemoveItem = (index) => {
    const newItems = [...formData.items];
    newItems.splice(index, 1);
    setFormData({
      ...formData,
      items: newItems.length > 0 ? newItems : [createEmptyItem()]
    });
  };
  
  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // If selecting a medicine from the dropdown, also update medication_name and unit
    if (field === 'medication_id' && value) {
      const selectedMedicine = availableMedicines.find(med => med.id === parseInt(value));
      if (selectedMedicine) {
        newItems[index].medication_name = selectedMedicine.name;
        // Default dosage based on medicine unit
        newItems[index].dosage = `1 ${selectedMedicine.unit}`;
      }
    }
    
    setFormData({
      ...formData,
      items: newItems
    });
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.medical_record_id) {
      toast.error('ID rekam medis harus diisi');
      return;
    }
    
    // Validate items
    const invalidItems = formData.items.filter(item => 
      !item.medication_name || !item.dosage || !item.frequency || !item.duration || !item.quantity
    );
    
    if (invalidItems.length > 0) {
      toast.error('Semua data obat harus diisi lengkap');
      return;
    }
    
    setIsSaving(true);
    try {
      const response = await fetch('/api/prescriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Gagal membuat resep');
      }
      
      toast.success('Resep berhasil dibuat');
      
      // Navigate back to medical record page or to the prescription detail page
      if (medical_record_id) {
        router.push(`/medical-records/${medical_record_id}`);
      } else {
        router.push(`/prescriptions/${data.id}`);
      }
    } catch (error) {
      console.error('Error creating prescription:', error);
      toast.error(error.message || 'Terjadi kesalahan saat membuat resep');
    } finally {
      setIsSaving(false);
    }
  };
  
  if (isLoadingMedicalRecord || isLoadingMedicines) {
    return (
      <Layout title="Buat Resep">
        <div className="h-64 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }
  
  if (!medical_record_id) {
    return (
      <Layout title="Buat Resep">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6 text-center text-gray-500">
          <p>Untuk membuat resep, silakan buka dari halaman rekam medis</p>
          <button
            onClick={() => router.push('/medical-records')}
            className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            Lihat Rekam Medis
          </button>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout title="Buat Resep">
      <div className="mb-6">
        <button 
          onClick={() => router.back()}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Kembali
        </button>
      </div>
      
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Buat Resep Baru</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Tambahkan resep untuk pasien {medicalRecord?.patient_name || 'Unknown'}
          </p>
        </div>
        
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              {/* Patient Information */}
              <div className="bg-gray-50 p-4 rounded-md">
                <h4 className="text-base font-medium text-gray-900 mb-2">Informasi Pasien</h4>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Nama Pasien</dt>
                    <dd className="mt-1 text-sm text-gray-900">{medicalRecord?.patient_name || 'Unknown'}</dd>
                  </div>
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">NIK</dt>
                    <dd className="mt-1 text-sm text-gray-900">{medicalRecord?.patient_nik || 'Unknown'}</dd>
                  </div>
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Dokter</dt>
                    <dd className="mt-1 text-sm text-gray-900">{medicalRecord?.doctor_name || 'Unknown'}</dd>
                  </div>
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Diagnosis</dt>
                    <dd className="mt-1 text-sm text-gray-900">{medicalRecord?.diagnosis || '-'}</dd>
                  </div>
                </dl>
              </div>
              
              {/* Prescription Notes */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                  Catatan Resep
                </label>
                <div className="mt-1">
                  <textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border border-gray-300 rounded-md"
                    placeholder="Tambahkan catatan khusus untuk apoteker jika perlu"
                    value={formData.notes}
                    onChange={handleChange}
                  />
                </div>
              </div>
              
              {/* Medications Section */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-base font-medium text-gray-900">Daftar Obat</h4>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    <PlusIcon className="h-4 w-4 mr-1" />
                    Tambah Obat
                  </button>
                </div>
                
                <div className="space-y-4">
                  {formData.items.map((item, index) => (
                    <div key={index} className="bg-gray-50 p-4 rounded-md relative">
                      {formData.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="absolute top-2 right-2 text-gray-400 hover:text-gray-500"
                        >
                          <XMarkIcon className="h-5 w-5" />
                        </button>
                      )}
                      
                      <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-6">
                        <div className="sm:col-span-3">
                          <label htmlFor={`medication_${index}`} className="block text-sm font-medium text-gray-700">
                            Nama Obat *
                          </label>
                          <div className="mt-1">
                            <select
                              id={`medication_${index}`}
                              name={`medication_${index}`}
                              className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              value={item.medication_id}
                              onChange={(e) => handleItemChange(index, 'medication_id', e.target.value)}
                              required
                            >
                              <option value="">Pilih Obat</option>
                              {availableMedicines.map((medicine) => (
                                <option 
                                  key={medicine.id} 
                                  value={medicine.id}
                                  disabled={medicine.stock < 1}
                                >
                                  {medicine.name} ({medicine.stock} {medicine.unit} tersedia)
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        
                        <div className="sm:col-span-3">
                          <label htmlFor={`dosage_${index}`} className="block text-sm font-medium text-gray-700">
                            Dosis *
                          </label>
                          <div className="mt-1">
                            <input
                              type="text"
                              id={`dosage_${index}`}
                              name={`dosage_${index}`}
                              className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              placeholder="Contoh: 500 mg, 1 tablet, dsb"
                              value={item.dosage}
                              onChange={(e) => handleItemChange(index, 'dosage', e.target.value)}
                              required
                            />
                          </div>
                        </div>
                        
                        <div className="sm:col-span-2">
                          <label htmlFor={`frequency_${index}`} className="block text-sm font-medium text-gray-700">
                            Frekuensi *
                          </label>
                          <div className="mt-1">
                            <select
                              id={`frequency_${index}`}
                              name={`frequency_${index}`}
                              className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              value={item.frequency}
                              onChange={(e) => handleItemChange(index, 'frequency', e.target.value)}
                              required
                            >
                              <option value="">Pilih Frekuensi</option>
                              <option value="1x sehari">1x sehari</option>
                              <option value="2x sehari">2x sehari</option>
                              <option value="3x sehari">3x sehari</option>
                              <option value="4x sehari">4x sehari</option>
                              <option value="Tiap 4 jam">Tiap 4 jam</option>
                              <option value="Tiap 6 jam">Tiap 6 jam</option>
                              <option value="Tiap 8 jam">Tiap 8 jam</option>
                              <option value="Tiap 12 jam">Tiap 12 jam</option>
                              <option value="Jika diperlukan">Jika diperlukan</option>
                            </select>
                          </div>
                        </div>
                        
                        <div className="sm:col-span-2">
                          <label htmlFor={`duration_${index}`} className="block text-sm font-medium text-gray-700">
                            Durasi *
                          </label>
                          <div className="mt-1">
                            <select
                              id={`duration_${index}`}
                              name={`duration_${index}`}
                              className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              value={item.duration}
                              onChange={(e) => handleItemChange(index, 'duration', e.target.value)}
                              required
                            >
                              <option value="">Pilih Durasi</option>
                              <option value="3 hari">3 hari</option>
                              <option value="5 hari">5 hari</option>
                              <option value="7 hari">7 hari</option>
                              <option value="10 hari">10 hari</option>
                              <option value="14 hari">14 hari</option>
                              <option value="30 hari">30 hari</option>
                              <option value="Sampai habis">Sampai habis</option>
                            </select>
                          </div>
                        </div>
                        
                        <div className="sm:col-span-2">
                          <label htmlFor={`quantity_${index}`} className="block text-sm font-medium text-gray-700">
                            Jumlah *
                          </label>
                          <div className="mt-1">
                            <input
                              type="number"
                              id={`quantity_${index}`}
                              name={`quantity_${index}`}
                              className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                              required
                            />
                          </div>
                        </div>
                        
                        <div className="sm:col-span-6">
                          <label htmlFor={`notes_${index}`} className="block text-sm font-medium text-gray-700">
                            Catatan Tambahan
                          </label>
                          <div className="mt-1">
                            <input
                              type="text"
                              id={`notes_${index}`}
                              name={`notes_${index}`}
                              className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              placeholder="Contoh: Setelah makan, hindari alkohol, dsb"
                              value={item.notes}
                              onChange={(e) => handleItemChange(index, 'notes', e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-400"
                  >
                    {isSaving ? 'Menyimpan...' : 'Simpan Resep'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
} 