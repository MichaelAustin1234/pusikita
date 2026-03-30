import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';
import { format } from 'date-fns';

// Define the administrasi service URL
const ADMIN_SERVICE_URL = "http://localhost:5001";

export async function GET() {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('doctor_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    // Fetch today's appointments from administration service 
    const adminAppointmentsResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments?date=${today}`);
    
    if (!adminAppointmentsResponse.ok) {
      throw new Error('Failed to fetch appointments from administration service');
    }
    
    const adminAppointments = await adminAppointmentsResponse.json();
    
    // Get medical record IDs for these appointments
    const appointmentIds = adminAppointments.map(a => a.id).join(',');
    
    if (!appointmentIds) {
      // If no appointments, return empty array
      return NextResponse.json([]);
    }
    
    // Find associated medical records for these appointments
    const [medicalRecords] = await pool.query(`
      SELECT appointment_id, id as medical_record_id
      FROM medical_records
      WHERE appointment_id IN (${appointmentIds})
    `);
    
    // Create a map of appointment_id to medical_record_id
    const medicalRecordMap = {};
    medicalRecords.forEach(record => {
      medicalRecordMap[record.appointment_id] = record.medical_record_id;
    });
    
    // Enrich appointments with medical record information
    const enrichedAppointments = adminAppointments.map(appointment => {
      return {
        ...appointment,
        medical_record_id: medicalRecordMap[appointment.id] || null
      };
    });
    
    return NextResponse.json(enrichedAppointments);
  } catch (error) {
    console.error('Error fetching today\'s appointments:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data janji temu hari ini' },
      { status: 500 }
    );
  }
} 