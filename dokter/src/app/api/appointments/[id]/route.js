import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// Define the administrasi service URL
const ADMIN_SERVICE_URL = "http://localhost:5001";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    // Get user session
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('doctor_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    // Fetch appointment from administration service
    const adminAppointmentResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments/${id}`);
    
    if (!adminAppointmentResponse.ok) {
      if (adminAppointmentResponse.status === 404) {
        return NextResponse.json(
          { message: 'Janji temu tidak ditemukan' },
          { status: 404 }
        );
      }
      throw new Error('Failed to fetch appointment from administration service');
    }
    
    const appointment = await adminAppointmentResponse.json();
    
    // Check if there's an associated medical record
    const [medicalRecords] = await pool.query(`
      SELECT id as medical_record_id
      FROM medical_records
      WHERE appointment_id = ?
    `, [id]);
    
    if (medicalRecords.length > 0) {
      appointment.medical_record_id = medicalRecords[0].medical_record_id;
    }
    
    return NextResponse.json(appointment);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data janji temu' },
      { status: 500 }
    );
  }
}

// Update appointment status
export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const { status } = await request.json();
    
    // Validate status
    if (!status || !['scheduled', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      return NextResponse.json(
        { message: 'Status tidak valid' },
        { status: 400 }
      );
    }
    
    // Get user session
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('doctor_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    // Update appointment status via administration service
    const updateResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status })
    });
    
    if (!updateResponse.ok) {
      if (updateResponse.status === 404) {
        return NextResponse.json(
          { message: 'Janji temu tidak ditemukan' },
          { status: 404 }
        );
      }
      throw new Error('Failed to update appointment status via administration service');
    }
    
    return NextResponse.json({
      message: 'Status janji temu berhasil diperbarui'
    });
  } catch (error) {
    console.error('Error updating appointment status:', error);
    return NextResponse.json(
      { message: 'Gagal memperbarui status janji temu' },
      { status: 500 }
    );
  }
} 