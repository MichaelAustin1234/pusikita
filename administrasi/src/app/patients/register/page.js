'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Layout from '@/app/components/Layout';
import BackButton from '@/app/components/BackButton';

export default function PatientRegistration() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const data = {
      nik: formData.get('nik'),
      name: formData.get('name'),
      birth_date: formData.get('birth_date'),
      gender: formData.get('gender'),
      address: formData.get('address'),
      phone: formData.get('phone')
    };

    try {
      const response = await fetch('/api/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to register patient');
      }

      toast.success('Pasien berhasil didaftarkan');
      router.push('/patients');
    } catch (error) {
      toast.error(error.message || 'Gagal mendaftarkan pasien');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Registrasi Pasien Baru">
      <div className="mb-6">
        <BackButton href="/patients" label="Kembali ke Daftar Pasien" />
      </div>
      
      <div className="max-w-2xl mx-auto">
        <div className="card">
          <h1 className="text-xl font-semibold text-gray-900 mb-6">Registrasi Pasien Baru</h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="nik" className="block text-sm font-medium text-gray-700">
                NIK
              </label>
              <input
                type="text"
                name="nik"
                id="nik"
                required
                maxLength={16}
                pattern="[0-9]{16}"
                className="input-field mt-1"
                placeholder="Masukkan NIK pasien (16 digit)"
              />
              <p className="mt-1 text-xs text-gray-500">NIK harus 16 digit angka</p>
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Nama Lengkap
              </label>
              <input
                type="text"
                name="name"
                id="name"
                required
                className="input-field mt-1"
                placeholder="Masukkan nama lengkap pasien"
              />
            </div>

            <div>
              <label htmlFor="birth_date" className="block text-sm font-medium text-gray-700">
                Tanggal Lahir
              </label>
              <input
                type="date"
                name="birth_date"
                id="birth_date"
                required
                className="input-field mt-1"
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                Jenis Kelamin
              </label>
              <select
                name="gender"
                id="gender"
                required
                className="input-field mt-1"
              >
                <option value="">Pilih jenis kelamin</option>
                <option value="male">Laki-laki</option>
                <option value="female">Perempuan</option>
              </select>
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                Alamat
              </label>
              <textarea
                name="address"
                id="address"
                required
                rows={3}
                className="input-field mt-1"
                placeholder="Masukkan alamat lengkap pasien"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Nomor Telepon
              </label>
              <input
                type="tel"
                name="phone"
                id="phone"
                required
                pattern="[0-9]{10,13}"
                className="input-field mt-1"
                placeholder="Masukkan nomor telepon pasien"
              />
              <p className="mt-1 text-xs text-gray-500">Format: 10-13 digit angka tanpa spasi</p>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary disabled:opacity-50"
              >
                {loading ? 'Mendaftarkan...' : 'Daftarkan Pasien'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
} 