import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// Define the pharmacy service URL
const PHARMACY_SERVICE_URL = "http://localhost:5003";

// GET all prescriptions
export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const medicalRecordId = searchParams.get('medical_record_id');
    
    // Get user session
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('doctor_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    // Build the query
    let query = `
      SELECT 
        p.*,
        COUNT(pi.id) as items_count
      FROM 
        prescriptions p
      LEFT JOIN
        prescription_items pi ON p.id = pi.prescription_id
    `;
    
    const queryParams = [];
    
    if (medicalRecordId) {
      query += ' WHERE p.medical_record_id = ?';
      queryParams.push(medicalRecordId);
    }
    
    query += ' GROUP BY p.id ORDER BY p.created_at DESC';
    
    // Get prescriptions
    const [prescriptions] = await pool.query(query, queryParams);
    
    return NextResponse.json(prescriptions);
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data resep' },
      { status: 500 }
    );
  }
}

// Create a new prescription
export async function POST(request) {
  try {
    const data = await request.json();
    const { medical_record_id, notes, items } = data;
    
    // Validate required fields
    if (!medical_record_id || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { message: 'Data resep tidak lengkap' },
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
    
    // Fetch medical record to get patient_id
    const [medicalRecords] = await pool.query(
      'SELECT patient_id, diagnosis FROM medical_records WHERE id = ?',
      [medical_record_id]
    );
    
    if (medicalRecords.length === 0) {
      return NextResponse.json(
        { message: 'Rekam medis tidak ditemukan' },
        { status: 404 }
      );
    }
    
    const { patient_id, diagnosis } = medicalRecords[0];
    
    // Start a transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      // Insert the prescription
      const [result] = await connection.query(
        `INSERT INTO prescriptions 
        (medical_record_id, doctor_id, patient_id, notes, status) 
        VALUES (?, ?, ?, ?, 'pending')`,
        [medical_record_id, doctor_id, patient_id, notes || null]
      );
      
      const prescription_id = result.insertId;
      
      // Insert prescription items
      for (const item of items) {
        await connection.query(
          `INSERT INTO prescription_items 
          (prescription_id, medication_id, medication_name, dosage, frequency, duration, quantity, notes) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            prescription_id,
            item.medication_id || 0,
            item.medication_name,
            item.dosage,
            item.frequency,
            item.duration,
            item.quantity,
            item.notes || null
          ]
        );
      }
      
      // Commit the transaction
      await connection.commit();
      
      // Get doctor name
      const [doctors] = await pool.query(
        'SELECT name FROM users WHERE id = ?',
        [doctor_id]
      );
      const doctor_name = doctors.length > 0 ? doctors[0].name : 'Unknown Doctor';
      
      // Get patient name
      const [patients] = await pool.query(
        'SELECT name FROM patients WHERE id = ?',
        [patient_id]
      );
      const patient_name = patients.length > 0 ? patients[0].name : 'Unknown Patient';
      
      // Send the prescription to the pharmacy service
      try {
        const pharmacyPayload = {
          id: prescription_id,
          patient_id,
          patient_name,
          doctor_id,
          doctor_name,
          medical_record_id,
          diagnosis,
          notes: notes || null,
          items: items.map(item => ({
            medicine_name: item.medication_name,
            medicine_unit: item.dosage.split(' ').pop() || 'tablet',
            quantity: item.quantity,
            dosage: item.dosage,
            instructions: `${item.frequency}, ${item.duration}${item.notes ? `. ${item.notes}` : ''}`
          }))
        };
        
        const pharmacyResponse = await fetch(`${PHARMACY_SERVICE_URL}/api/prescriptions/sync`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(pharmacyPayload),
        });
        
        if (!pharmacyResponse.ok) {
          console.error('Warning: Failed to sync prescription with pharmacy service');
          // We don't return error here, just log the warning
        }
      } catch (syncError) {
        console.error('Error syncing prescription with pharmacy service:', syncError);
        // We don't return error here as the prescription was created successfully
      }
      
      return NextResponse.json({
        message: 'Resep berhasil dibuat',
        id: prescription_id
      }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error creating prescription:', error);
    return NextResponse.json(
      { message: 'Gagal membuat resep' },
      { status: 500 }
    );
  }
} 