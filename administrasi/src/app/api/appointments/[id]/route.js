import { NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET a single appointment
export async function GET(request, { params }) {
  const { id } = params;
  
  try {
    const [appointment] = await pool.query(
      `SELECT a.*, p.name as patient_name, p.nik 
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       WHERE a.id = ?`,
      [id]
    );
    
    if (appointment.length === 0) {
      return NextResponse.json(
        { message: 'Janji temu tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(appointment[0]);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data janji temu' },
      { status: 500 }
    );
  }
}

// DELETE an appointment
export async function DELETE(request, { params }) {
  const { id } = params;
  
  try {
    // Check if appointment exists and is not completed
    const [appointment] = await pool.query(
      'SELECT status FROM appointments WHERE id = ?',
      [id]
    );
    
    if (appointment.length === 0) {
      return NextResponse.json(
        { message: 'Janji temu tidak ditemukan' },
        { status: 404 }
      );
    }
    
    if (appointment[0].status === 'completed') {
      return NextResponse.json(
        { message: 'Tidak dapat menghapus janji temu yang sudah selesai' },
        { status: 400 }
      );
    }
    
    // Delete the appointment
    const [result] = await pool.query(
      'DELETE FROM appointments WHERE id = ?',
      [id]
    );
    
    return NextResponse.json({ message: 'Janji temu berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    return NextResponse.json(
      { message: 'Gagal menghapus janji temu' },
      { status: 500 }
    );
  }
}

// Update an appointment
export async function PATCH(request, { params }) {
  const { id } = params;
  const data = await request.json();
  
  try {
    // Check if appointment exists and is not completed
    const [appointment] = await pool.query(
      'SELECT status FROM appointments WHERE id = ?',
      [id]
    );
    
    if (appointment.length === 0) {
      return NextResponse.json(
        { message: 'Janji temu tidak ditemukan' },
        { status: 404 }
      );
    }
    
    if (appointment[0].status === 'completed') {
      return NextResponse.json(
        { message: 'Tidak dapat mengubah janji temu yang sudah selesai' },
        { status: 400 }
      );
    }
    
    const { appointment_date, appointment_time, notes } = data;
    
    // Update the appointment
    await pool.query(
      `UPDATE appointments 
       SET appointment_date = ?, appointment_time = ?, notes = ?
       WHERE id = ?`,
      [appointment_date, appointment_time, notes, id]
    );
    
    return NextResponse.json({ 
      message: 'Janji temu berhasil diperbarui',
      id 
    });
  } catch (error) {
    console.error('Error updating appointment:', error);
    return NextResponse.json(
      { message: 'Gagal memperbarui janji temu' },
      { status: 500 }
    );
  }
} 