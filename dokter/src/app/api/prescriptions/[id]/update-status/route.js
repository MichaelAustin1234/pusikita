import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request, { params }) {
  try {
    const { id } = params;
    const { status } = await request.json();
    
    // Validate status
    if (!status || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { message: 'Status tidak valid' },
        { status: 400 }
      );
    }
    
    // Check if prescription exists
    const [prescriptions] = await pool.query(
      'SELECT id FROM prescriptions WHERE id = ?',
      [id]
    );
    
    if (prescriptions.length === 0) {
      return NextResponse.json(
        { message: 'Resep tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Update prescription status
    await pool.query(
      'UPDATE prescriptions SET status = ?, updated_at = NOW() WHERE id = ?',
      [status, id]
    );
    
    return NextResponse.json({
      message: `Status resep berhasil diperbarui menjadi ${status}`
    });
  } catch (error) {
    console.error('Error updating prescription status:', error);
    return NextResponse.json(
      { message: 'Gagal memperbarui status resep' },
      { status: 500 }
    );
  }
} 