import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    // Ambil 5 pasien terbaru
    const [recentPatients] = await pool.query(
      'SELECT id, name, created_at FROM patients ORDER BY created_at DESC LIMIT 5'
    );
    
    // Ambil 5 janji temu terbaru
    const [recentAppointments] = await pool.query(`
      SELECT a.id, a.appointment_date, a.appointment_time, a.status, p.name as patient_name 
      FROM appointments a 
      JOIN patients p ON a.patient_id = p.id 
      ORDER BY a.created_at DESC 
      LIMIT 5
    `);
    
    // Gabungkan menjadi notifikasi
    const notifications = [
      ...recentPatients.map(patient => ({
        id: `patient-${patient.id}`,
        title: 'Pasien Baru',
        message: `Pasien ${patient.name} telah terdaftar`,
        timestamp: patient.created_at,
        type: 'patient'
      })),
      ...recentAppointments.map(appointment => ({
        id: `appointment-${appointment.id}`,
        title: 'Janji Temu Baru',
        message: `Janji temu dengan ${appointment.patient_name} pada ${new Date(appointment.appointment_date).toLocaleDateString('id-ID')} pukul ${appointment.appointment_time}`,
        timestamp: appointment.created_at,
        type: 'appointment'
      }))
    ];
    
    // Urutkan berdasarkan timestamp terbaru
    notifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Batasi jumlah notifikasi yang dikembalikan
    return NextResponse.json(notifications.slice(0, 5));
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 