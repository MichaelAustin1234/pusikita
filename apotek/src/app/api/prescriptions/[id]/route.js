import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// Define the dokter service URL
const DOCTOR_SERVICE_URL = "http://localhost:5002";

// GET prescription by ID
export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    // Get user session
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('pharmacy_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    // Try to get prescription from our local database first
    const [prescriptions] = await pool.query(
      'SELECT * FROM prescriptions WHERE id = ?',
      [id]
    );
    
    // If we have the prescription locally, return it
    if (prescriptions.length > 0) {
      return NextResponse.json(prescriptions[0]);
    }
    
    // Otherwise, fetch from the doctor service to sync
    try {
      const doctorPrescriptionRes = await fetch(`${DOCTOR_SERVICE_URL}/api/prescriptions/${id}`);
      
      if (!doctorPrescriptionRes.ok) {
        throw new Error('Failed to fetch prescription from doctor service');
      }
      
      const prescription = await doctorPrescriptionRes.json();
      
      // Insert the prescription into our local database
      await pool.query(
        `INSERT INTO prescriptions (
          id, patient_id, patient_name, doctor_id, doctor_name, 
          medical_record_id, diagnosis, notes, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          prescription.id,
          prescription.patient_id,
          prescription.patient_name,
          prescription.doctor_id,
          prescription.doctor_name,
          prescription.medical_record_id,
          prescription.diagnosis,
          prescription.notes,
          prescription.status || 'pending',
          prescription.created_at
        ]
      );
      
      // Insert prescription items
      if (prescription.items && prescription.items.length > 0) {
        for (const item of prescription.items) {
          // Check if the medicine exists in our database
          const [existingMedicine] = await pool.query(
            'SELECT id FROM medicines WHERE name = ?',
            [item.medicine_name]
          );
          
          let medicineId;
          
          if (existingMedicine.length > 0) {
            medicineId = existingMedicine[0].id;
          } else {
            // Create the medicine with minimal data
            const [newMedicine] = await pool.query(
              `INSERT INTO medicines (name, description, stock, minimum_stock, unit, price)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [item.medicine_name, '', 10, 3, item.medicine_unit || 'tablet', 0]
            );
            
            medicineId = newMedicine.insertId;
          }
          
          // Insert the prescription item
          await pool.query(
            `INSERT INTO prescription_items (
              prescription_id, medicine_id, medicine_name, medicine_unit,
              quantity, dosage, instructions
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              prescription.id,
              medicineId,
              item.medicine_name,
              item.medicine_unit || 'tablet',
              item.quantity,
              item.dosage,
              item.instructions
            ]
          );
        }
      }
      
      return NextResponse.json(prescription);
    } catch (error) {
      console.error('Error syncing with doctor service:', error);
      return NextResponse.json(
        { message: 'Resep tidak ditemukan' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error fetching prescription:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data resep' },
      { status: 500 }
    );
  }
} 