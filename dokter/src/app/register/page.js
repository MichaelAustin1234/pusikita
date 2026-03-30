'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const data = {
      username: formData.get('username'),
      password: formData.get('password'),
      name: formData.get('name'),
      specialty: formData.get('specialty') || 'Umum',
      role: 'doctor'
    };
    
    // Check if password matches confirmation
    if (formData.get('password') !== formData.get('confirmPassword')) {
      toast.error('Password dan konfirmasi password tidak cocok');
      setLoading(false);
      return;
    }
    
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Register gagal');
      toast.success('Register berhasil! Silakan login.');
      router.push('/login');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Register Dokter</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Username</label>
            <input name="username" type="text" required className="input-field mt-1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
            <input name="name" type="text" required className="input-field mt-1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Spesialisasi</label>
            <input name="specialty" type="text" className="input-field mt-1" placeholder="Opsional" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input name="password" type="password" required className="input-field mt-1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Konfirmasi Password</label>
            <input name="confirmPassword" type="password" required className="input-field mt-1" />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Memproses...' : 'Register'}
          </button>
        </form>
        <div className="text-center mt-4 text-sm">
          Sudah punya akun?{' '}
          <a href="/login" className="text-[#4ade80] hover:underline">Login</a>
        </div>
      </div>
    </div>
  );
} 