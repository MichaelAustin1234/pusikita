import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const ids = searchParams.get('ids');
    const limit = searchParams.get('limit') || 100;
    
    let query = `
      SELECT * FROM patients 
      WHERE 1=1
    `;
    
    const queryParams = [];
    
    // Handle specific IDs if provided
    if (ids) {
      const idList = ids.split(',').map(id => parseInt(id));
      if (idList.length > 0) {
        const placeholders = idList.map(() => '?').join(',');
        query += ` AND id IN (${placeholders})`;
        queryParams.push(...idList);
      }
    }
    
    // Add search term if provided
    if (search) {
      query += ` AND (name LIKE ? OR nik LIKE ?)`;
      queryParams.push(`%${search}%`, `%${search}%`);
    }
    
    // Add ordering and limit
    query += ` ORDER BY name ASC LIMIT ?`;
    queryParams.push(parseInt(limit));
    
    const [patients] = await pool.query(query, queryParams);
    
    return NextResponse.json(patients);
  } catch (error) {
    console.error('Error fetching patients:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data pasien' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const { name, nik, gender, birth_date, address, phone } = data;
    
    // Validate required fields
    if (!name || !nik || !gender || !birth_date) {
      return NextResponse.json(
        { message: 'Data pasien tidak lengkap' },
        { status: 400 }
      );
    }
    
    // Check for duplicate NIK
    const [existingPatient] = await pool.query('SELECT id FROM patients WHERE nik = ?', [nik]);
    if (existingPatient.length > 0) {
      return NextResponse.json(
        { message: 'NIK sudah terdaftar' },
        { status: 400 }
      );
    }
    
    // Create the patient
    const [result] = await pool.query(
      'INSERT INTO patients (name, nik, gender, birth_date, address, phone, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [name, nik, gender, birth_date, address || null, phone || null]
    );
    
    return NextResponse.json({
      message: 'Pasien berhasil didaftarkan',
      id: result.insertId
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating patient:', error);
    return NextResponse.json(
      { message: 'Gagal mendaftarkan pasien' },
      { status: 500 }
    );
  }
} 