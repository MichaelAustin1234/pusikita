import { NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET endpoint to retrieve a single patient
export async function GET(request, { params }) {
  const { id } = params;
  
  try {
    const [patient] = await pool.query(
      'SELECT * FROM patients WHERE id = ?',
      [id]
    );
    
    if (patient.length === 0) {
      return NextResponse.json(
        { message: 'Pasien tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(patient[0]);
  } catch (error) {
    console.error('Error fetching patient:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data pasien' },
      { status: 500 }
    );
  }
}

// DELETE endpoint to remove a patient
export async function DELETE(request, { params }) {
  const { id } = params;
  
  try {
    // Check if patient has appointments
    const [appointments] = await pool.query(
      'SELECT id, status FROM appointments WHERE patient_id = ?',
      [id]
    );
    
    // Only allow deletion if there are no completed appointments
    const hasCompletedAppointments = appointments.some(
      appt => appt.status === 'completed'
    );
    
    if (hasCompletedAppointments) {
      return NextResponse.json(
        { message: 'Tidak dapat menghapus pasien dengan riwayat kunjungan yang sudah selesai' },
        { status: 400 }
      );
    }
    
    // Delete any existing scheduled appointments first
    if (appointments.length > 0) {
      await pool.query(
        'DELETE FROM appointments WHERE patient_id = ?',
        [id]
      );
    }
    
    // Delete the patient
    const [result] = await pool.query(
      'DELETE FROM patients WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Pasien tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ message: 'Pasien berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    return NextResponse.json(
      { message: 'Gagal menghapus pasien' },
      { status: 500 }
    );
  }
}

// PATCH endpoint to update patient details
export async function PATCH(request, { params }) {
  const { id } = params;
  const data = await request.json();
  
  try {
    const { name, gender, birth_date, address, phone } = data;
    
    const [result] = await pool.query(
      `UPDATE patients 
       SET name = ?, gender = ?, birth_date = ?, address = ?, phone = ?
       WHERE id = ?`,
      [name, gender, birth_date, address, phone, id]
    );
    
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Pasien tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ 
      message: 'Data pasien berhasil diperbarui',
      id 
    });
  } catch (error) {
    console.error('Error updating patient:', error);
    return NextResponse.json(
      { message: 'Gagal memperbarui data pasien' },
      { status: 500 }
    );
  }
} 