import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];
    
    // Query to get appointments for today's date only
    const query = `
      SELECT a.*, p.name as patient_name, p.nik
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      WHERE a.appointment_date = ?
      ORDER BY a.appointment_time ASC
    `;
    
    const [appointments] = await pool.query(query, [today]);
    
    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Error fetching today\'s appointments:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data janji temu hari ini' },
      { status: 500 }
    );
  }
} 