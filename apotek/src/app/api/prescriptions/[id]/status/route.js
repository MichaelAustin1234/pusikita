import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    // Get the prescription status
    const [prescriptions] = await pool.query(
      'SELECT id, status, updated_at FROM prescriptions WHERE id = ?',
      [id]
    );
    
    if (prescriptions.length === 0) {
      return NextResponse.json(
        { message: 'Resep tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      id: prescriptions[0].id,
      status: prescriptions[0].status,
      updated_at: prescriptions[0].updated_at
    });
  } catch (error) {
    console.error('Error fetching prescription status:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil status resep' },
      { status: 500 }
    );
  }
} 