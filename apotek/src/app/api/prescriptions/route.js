import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// Define the dokter service URL
const DOCTOR_SERVICE_URL = "http://localhost:5002";

// GET all prescriptions
export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    
    // Get user session
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('pharmacy_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    // Try to get prescriptions from our local database first
    let localPrescriptionsQuery = 'SELECT * FROM prescriptions';
    const queryParams = [];
    
    if (status) {
      localPrescriptionsQuery += ' WHERE status = ?';
      queryParams.push(status);
    }
    
    localPrescriptionsQuery += ' ORDER BY created_at DESC';
    
    const [localPrescriptions] = await pool.query(localPrescriptionsQuery, queryParams);
    
    // If we have prescriptions locally, return them
    if (localPrescriptions.length > 0) {
      return NextResponse.json(localPrescriptions);
    }
    
    // Otherwise, fetch from the doctor service to sync
    try {
      const doctorPrescriptionsRes = await fetch(`${DOCTOR_SERVICE_URL}/api/prescriptions`);
      
      if (!doctorPrescriptionsRes.ok) {
        throw new Error('Failed to fetch prescriptions from doctor service');
      }
      
      const doctorPrescriptions = await doctorPrescriptionsRes.json();
      
      // Insert the prescriptions into our local database
      for (const prescription of doctorPrescriptions) {
        // Check if prescription already exists in our database
        const [existingPrescription] = await pool.query(
          'SELECT id FROM prescriptions WHERE id = ?',
          [prescription.id]
        );
        
        if (existingPrescription.length === 0) {
          // Insert the prescription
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
        }
      }
      
      // Query the prescriptions again (now with the synced data)
      const [updatedPrescriptions] = await pool.query(localPrescriptionsQuery, queryParams);
      
      return NextResponse.json(updatedPrescriptions);
    } catch (error) {
      console.error('Error syncing with doctor service:', error);
      // Return empty array if we can't sync
      return NextResponse.json([]);
    }
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data resep' },
      { status: 500 }
    );
  }
} 