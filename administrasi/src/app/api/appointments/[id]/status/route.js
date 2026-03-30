import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const { status } = await request.json();
    
    // Validate the status value
    const validStatuses = ['scheduled', 'in_progress', 'completed', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { message: 'Status tidak valid' },
        { status: 400 }
      );
    }
    
    // Check if appointment exists
    const [appointment] = await pool.query(
      'SELECT id FROM appointments WHERE id = ?',
      [id]
    );
    
    if (appointment.length === 0) {
      return NextResponse.json(
        { message: 'Janji temu tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Update the appointment status
    await pool.query(
      'UPDATE appointments SET status = ? WHERE id = ?',
      [status, id]
    );
    
    return NextResponse.json({
      message: 'Status janji temu berhasil diperbarui',
      id,
      status
    });
  } catch (error) {
    console.error('Error updating appointment status:', error);
    return NextResponse.json(
      { message: 'Gagal memperbarui status janji temu' },
      { status: 500 }
    );
  }
} 