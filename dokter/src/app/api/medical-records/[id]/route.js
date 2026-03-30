import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// Define the administrasi service URL
const ADMIN_SERVICE_URL = "http://localhost:5001";

// GET medical record by ID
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
    
    // Get the medical record
    const [records] = await pool.query(`
      SELECT 
        m.*,
        u.name as doctor_name
      FROM 
        medical_records m
      JOIN 
        users u ON m.doctor_id = u.id
      WHERE 
        m.id = ?
    `, [id]);
    
    if (records.length === 0) {
      return NextResponse.json(
        { message: 'Rekam medis tidak ditemukan' },
        { status: 404 }
      );
    }
    
    const medicalRecord = records[0];
    
    // Fetch patient data from administration service
    const patientResponse = await fetch(`${ADMIN_SERVICE_URL}/api/patients/${medicalRecord.patient_id}`);
    if (!patientResponse.ok) {
      console.error('Failed to fetch patient data from administration service');
      // Continue with limited patient data
      medicalRecord.patient_name = 'Unknown';
      medicalRecord.patient_nik = 'Unknown';
    } else {
      const patient = await patientResponse.json();
      medicalRecord.patient_name = patient.name;
      medicalRecord.patient_nik = patient.nik;
    }
    
    // Fetch appointment data from administration service
    const appointmentResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments/${medicalRecord.appointment_id}`);
    if (!appointmentResponse.ok) {
      console.error('Failed to fetch appointment data from administration service');
      // Continue with limited appointment data
      medicalRecord.appointment_date = null;
      medicalRecord.appointment_time = null;
    } else {
      const appointment = await appointmentResponse.json();
      medicalRecord.appointment_date = appointment.appointment_date;
      medicalRecord.appointment_time = appointment.appointment_time;
    }
    
    // Get prescriptions associated with this medical record
    const [prescriptions] = await pool.query(`
      SELECT 
        p.*,
        COUNT(pi.id) as item_count
      FROM 
        prescriptions p
      LEFT JOIN 
        prescription_items pi ON p.id = pi.prescription_id
      WHERE 
        p.medical_record_id = ?
      GROUP BY
        p.id
    `, [id]);
    
    medicalRecord.prescriptions = prescriptions;
    
    return NextResponse.json(medicalRecord);
  } catch (error) {
    console.error('Error fetching medical record:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data rekam medis' },
      { status: 500 }
    );
  }
}

// Update medical record
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const data = await request.json();
    const { complaint, diagnosis, notes } = data;
    
    // Validate required fields
    if (!complaint || !diagnosis) {
      return NextResponse.json(
        { message: 'Data rekam medis tidak lengkap' },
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
    
    // Check if medical record exists
    const [record] = await pool.query(
      'SELECT id, appointment_id FROM medical_records WHERE id = ?',
      [id]
    );
    
    if (record.length === 0) {
      return NextResponse.json(
        { message: 'Rekam medis tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Update the medical record
    await pool.query(
      `UPDATE medical_records 
       SET complaint = ?, diagnosis = ?, notes = ? 
       WHERE id = ?`,
      [complaint, diagnosis, notes || null, id]
    );
    
    return NextResponse.json({
      message: 'Rekam medis berhasil diperbarui'
    });
  } catch (error) {
    console.error('Error updating medical record:', error);
    return NextResponse.json(
      { message: 'Gagal memperbarui rekam medis' },
      { status: 500 }
    );
  }
}

// Complete medical record (mark appointment as completed)
export async function PATCH(request, { params }) {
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
    
    // Check if medical record exists
    const [record] = await pool.query(
      'SELECT id, appointment_id FROM medical_records WHERE id = ?',
      [id]
    );
    
    if (record.length === 0) {
      return NextResponse.json(
        { message: 'Rekam medis tidak ditemukan' },
        { status: 404 }
      );
    }
    
    const appointment_id = record[0].appointment_id;
    
    // Update appointment status to completed via administration service
    const updateResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments/${appointment_id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'completed' })
    });
    
    if (!updateResponse.ok) {
      throw new Error('Failed to update appointment status via administration service');
    }
    
    return NextResponse.json({
      message: 'Pemeriksaan selesai dan rekam medis disimpan'
    });
  } catch (error) {
    console.error('Error completing medical record:', error);
    return NextResponse.json(
      { message: 'Gagal menyelesaikan pemeriksaan' },
      { status: 500 }
    );
  }
} 