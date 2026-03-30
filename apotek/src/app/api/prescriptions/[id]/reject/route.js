import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// Define the dokter service URL
const DOCTOR_SERVICE_URL = "http://localhost:5002";

export async function POST(request, { params }) {
  try {
    const { id } = params;
    
    // Get user session
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('pharmacy_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    // Get prescription and check if it exists
    const [prescriptions] = await pool.query(
      'SELECT * FROM prescriptions WHERE id = ?',
      [id]
    );
    
    if (prescriptions.length === 0) {
      return NextResponse.json(
        { message: 'Resep tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Check if prescription is already approved or rejected
    if (prescriptions[0].status !== 'pending') {
      return NextResponse.json(
        { message: `Resep sudah ${prescriptions[0].status === 'approved' ? 'disetujui' : 'ditolak'}` },
        { status: 400 }
      );
    }
    
    // Update prescription status to rejected
    await pool.query(
      'UPDATE prescriptions SET status = ? WHERE id = ?',
      ['rejected', id]
    );
    
    // Notify the doctor service
    try {
      await fetch(`${DOCTOR_SERVICE_URL}/api/prescriptions/${id}/update-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'rejected' }),
      });
    } catch (notifyError) {
      console.error('Error notifying doctor service:', notifyError);
      // Continue even if notification fails
    }
    
    return NextResponse.json({
      message: 'Resep berhasil ditolak'
    });
  } catch (error) {
    console.error('Error rejecting prescription:', error);
    return NextResponse.json(
      { message: 'Gagal menolak resep' },
      { status: 500 }
    );
  }
} 