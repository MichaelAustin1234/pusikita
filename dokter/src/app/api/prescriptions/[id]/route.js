import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// Define the pharmacy service URL
const PHARMACY_SERVICE_URL = "http://localhost:5003";

// GET prescription by ID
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
    
    // Get the prescription
    const [prescriptions] = await pool.query(`
      SELECT 
        p.*,
        u.name as doctor_name,
        mr.diagnosis
      FROM 
        prescriptions p
      JOIN 
        users u ON p.doctor_id = u.id
      JOIN 
        medical_records mr ON p.medical_record_id = mr.id
      WHERE 
        p.id = ?
    `, [id]);
    
    if (prescriptions.length === 0) {
      return NextResponse.json(
        { message: 'Resep tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Get the prescription items
    const [items] = await pool.query(`
      SELECT * FROM prescription_items WHERE prescription_id = ?
    `, [id]);
    
    // Get patient name
    const prescription = prescriptions[0];
    const [patients] = await pool.query(
      'SELECT name FROM patients WHERE id = ?',
      [prescription.patient_id]
    );
    
    // Add patient_name to prescription
    prescription.patient_name = patients.length > 0 ? patients[0].name : 'Unknown';
    prescription.items = items;
    
    // Check pharmacy status, if the doctor's status is pending
    if (prescription.status === 'pending') {
      try {
        const pharmacyResponse = await fetch(`${PHARMACY_SERVICE_URL}/api/prescriptions/${id}/status`);
        if (pharmacyResponse.ok) {
          const pharmacyData = await pharmacyResponse.json();
          
          // If pharmacy status is different, update our status
          if (pharmacyData.status && pharmacyData.status !== prescription.status) {
            await pool.query(
              'UPDATE prescriptions SET status = ? WHERE id = ?',
              [pharmacyData.status, id]
            );
            
            prescription.status = pharmacyData.status;
          }
        }
      } catch (error) {
        console.error('Error checking pharmacy status:', error);
        // Continue with our status
      }
    }
    
    return NextResponse.json(prescription);
  } catch (error) {
    console.error('Error fetching prescription:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data resep' },
      { status: 500 }
    );
  }
} 