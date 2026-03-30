import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const patientId = searchParams.get('patientId');
    const date = searchParams.get('date');
    const ids = searchParams.get('ids');
    const countOnly = searchParams.get('countOnly') === 'true';
    const limit = searchParams.get('limit') || 100;
    
    // If countOnly is true, we'll return just the count
    if (countOnly) {
      let countQuery = `
        SELECT COUNT(*) as count
        FROM appointments a
        WHERE 1=1
      `;
      
      const countParams = [];
      
      if (status) {
        // Handle comma-separated statuses
        if (status.includes(',')) {
          const statusList = status.split(',').map(s => `'${s.trim()}'`).join(',');
          countQuery += ` AND a.status IN (${statusList})`;
        } else {
          countQuery += ` AND a.status = ?`;
          countParams.push(status);
        }
      }
      
      if (patientId) {
        countQuery += ` AND a.patient_id = ?`;
        countParams.push(patientId);
      }
      
      if (date) {
        countQuery += ` AND a.appointment_date = ?`;
        countParams.push(date);
      }
      
      const [result] = await pool.query(countQuery, countParams);
      return NextResponse.json({ count: result[0].count });
    }
    
    // Normal query for appointment data
    let query = `
      SELECT a.*, p.name as patient_name, p.nik
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      WHERE 1=1
    `;
    
    const queryParams = [];
    
    // Handle specific IDs if provided
    if (ids) {
      const idList = ids.split(',').map(id => parseInt(id));
      if (idList.length > 0) {
        const placeholders = idList.map(() => '?').join(',');
        query += ` AND a.id IN (${placeholders})`;
        queryParams.push(...idList);
      }
    }
    
    // Add other filters if provided
    if (status) {
      // Handle comma-separated statuses
      if (status.includes(',')) {
        const statusList = status.split(',').map(s => `'${s.trim()}'`).join(',');
        query += ` AND a.status IN (${statusList})`;
      } else {
        query += ` AND a.status = ?`;
        queryParams.push(status);
      }
    }
    
    if (patientId) {
      query += ` AND a.patient_id = ?`;
      queryParams.push(patientId);
    }
    
    if (date) {
      query += ` AND a.appointment_date = ?`;
      queryParams.push(date);
    }
    
    // Add sorting and limit
    query += ` ORDER BY a.appointment_date DESC, a.appointment_time ASC LIMIT ?`;
    queryParams.push(parseInt(limit));
    
    const [appointments] = await pool.query(query, queryParams);
    
    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data janji temu' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const { patient_id, appointment_date, appointment_time, notes } = data;
    
    // Validate required fields
    if (!patient_id || !appointment_date || !appointment_time) {
      return NextResponse.json(
        { message: 'Data janji temu tidak lengkap' },
        { status: 400 }
      );
    }
    
    // Check if patient exists
    const [patient] = await pool.query('SELECT id FROM patients WHERE id = ?', [patient_id]);
    if (patient.length === 0) {
      return NextResponse.json(
        { message: 'Pasien tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Check for duplicate appointments (same patient, date, time)
    const [existingAppointment] = await pool.query(
      `SELECT id FROM appointments 
       WHERE patient_id = ? AND appointment_date = ? AND appointment_time = ? AND status = 'scheduled'`,
      [patient_id, appointment_date, appointment_time]
    );
    
    if (existingAppointment.length > 0) {
      return NextResponse.json(
        { message: 'Pasien sudah memiliki janji temu pada waktu tersebut' },
        { status: 400 }
      );
    }
    
    // Create the appointment with 'scheduled' status
    const [result] = await pool.query(
      `INSERT INTO appointments 
       (patient_id, appointment_date, appointment_time, status, notes, created_at) 
       VALUES (?, ?, ?, 'scheduled', ?, NOW())`,
      [patient_id, appointment_date, appointment_time, notes || null]
    );
    
    return NextResponse.json({
      message: 'Janji temu berhasil dibuat',
      id: result.insertId
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating appointment:', error);
    return NextResponse.json(
      { message: 'Gagal membuat janji temu' },
      { status: 500 }
    );
  }
} 