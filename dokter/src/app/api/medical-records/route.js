import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// Define the administrasi service URL
const ADMIN_SERVICE_URL = "http://localhost:5001";

// GET all medical records
export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const patientId = searchParams.get('patientId');
    const limit = searchParams.get('limit') || 100;
    
    // Get user session
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('doctor_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    // Get medical records with association data
    const [records] = await pool.query(`
      SELECT 
        m.*,
        u.name as doctor_name
      FROM 
        medical_records m
      JOIN 
        users u ON m.doctor_id = u.id
      WHERE 1=1
      ${patientId ? ' AND m.patient_id = ?' : ''}
      ORDER BY m.created_at DESC LIMIT ?
    `, patientId ? [patientId, parseInt(limit)] : [parseInt(limit)]);
    
    // If no records, return empty array early
    if (records.length === 0) {
      return NextResponse.json([]);
    }
    
    // Collect unique patient IDs and appointment IDs
    const patientIds = [...new Set(records.map(r => r.patient_id))];
    const appointmentIds = [...new Set(records.map(r => r.appointment_id))];
    
    // Fetch patient data from administration service
    const patientsResponse = await fetch(`${ADMIN_SERVICE_URL}/api/patients?ids=${patientIds.join(',')}`);
    if (!patientsResponse.ok) {
      throw new Error('Failed to fetch patient data from administration service');
    }
    const patients = await patientsResponse.json();
    
    // Create a map of patient_id to patient data
    const patientMap = {};
    patients.forEach(patient => {
      patientMap[patient.id] = patient;
    });
    
    // Fetch appointment data from administration service
    const appointmentsResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments?ids=${appointmentIds.join(',')}`);
    if (!appointmentsResponse.ok) {
      throw new Error('Failed to fetch appointment data from administration service');
    }
    const appointments = await appointmentsResponse.json();
    
    // Create a map of appointment_id to appointment data
    const appointmentMap = {};
    appointments.forEach(appointment => {
      appointmentMap[appointment.id] = appointment;
    });
    
    // Enrich medical records with patient and appointment data
    const enrichedRecords = records.map(record => {
      const patient = patientMap[record.patient_id] || {};
      const appointment = appointmentMap[record.appointment_id] || {};
      
      return {
        ...record,
        patient_name: patient.name || 'Unknown',
        patient_nik: patient.nik || 'Unknown',
        appointment_date: appointment.appointment_date || null,
        appointment_time: appointment.appointment_time || null
      };
    });
    
    return NextResponse.json(enrichedRecords);
  } catch (error) {
    console.error('Error fetching medical records:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data rekam medis' },
      { status: 500 }
    );
  }
}

// Create new medical record
export async function POST(request) {
  try {
    const data = await request.json();
    const { appointment_id, patient_id, complaint, diagnosis, notes } = data;
    
    // Validate required fields
    if (!appointment_id || !patient_id || !complaint || !diagnosis) {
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
    
    const session = JSON.parse(sessionCookie.value);
    const doctor_id = session.id;
    
    // Check if appointment exists via administration service
    const appointmentResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments/${appointment_id}`);
    if (!appointmentResponse.ok) {
      if (appointmentResponse.status === 404) {
        return NextResponse.json(
          { message: 'Janji temu tidak ditemukan' },
          { status: 404 }
        );
      }
      throw new Error('Failed to verify appointment via administration service');
    }
    
    // Check if medical record already exists for this appointment
    const [existingRecord] = await pool.query(
      'SELECT id FROM medical_records WHERE appointment_id = ?',
      [appointment_id]
    );
    
    if (existingRecord.length > 0) {
      return NextResponse.json(
        { message: 'Rekam medis untuk janji temu ini sudah ada' },
        { status: 400 }
      );
    }
    
    // Create medical record
    const [result] = await pool.query(
      `INSERT INTO medical_records 
       (appointment_id, patient_id, doctor_id, complaint, diagnosis, notes) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [appointment_id, patient_id, doctor_id, complaint, diagnosis, notes || null]
    );
    
    // Update appointment status to in_progress via administration service
    const updateResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments/${appointment_id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'in_progress' })
    });
    
    if (!updateResponse.ok) {
      console.error('Failed to update appointment status, but medical record was created');
    }
    
    return NextResponse.json({
      message: 'Rekam medis berhasil dibuat',
      id: result.insertId
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating medical record:', error);
    return NextResponse.json(
      { message: 'Gagal membuat rekam medis' },
      { status: 500 }
    );
  }
} 