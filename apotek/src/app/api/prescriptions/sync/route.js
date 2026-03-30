import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request) {
  try {
    const prescriptionData = await request.json();
    
    // Validate required fields
    if (!prescriptionData.id || !prescriptionData.patient_id || !prescriptionData.doctor_id || 
        !prescriptionData.items || !Array.isArray(prescriptionData.items) || prescriptionData.items.length === 0) {
      return NextResponse.json(
        { message: 'Data resep tidak lengkap' },
        { status: 400 }
      );
    }
    
    // Begin transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      // Check if prescription already exists
      const [existingPrescription] = await connection.query(
        'SELECT id FROM prescriptions WHERE id = ?',
        [prescriptionData.id]
      );
      
      if (existingPrescription.length > 0) {
        // Prescription already exists, just update status if needed
        if (prescriptionData.status) {
          await connection.query(
            'UPDATE prescriptions SET status = ? WHERE id = ?',
            [prescriptionData.status, prescriptionData.id]
          );
        }
      } else {
        // Insert the prescription
        await connection.query(
          `INSERT INTO prescriptions (
            id, patient_id, patient_name, doctor_id, doctor_name, 
            medical_record_id, diagnosis, notes, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            prescriptionData.id,
            prescriptionData.patient_id,
            prescriptionData.patient_name,
            prescriptionData.doctor_id,
            prescriptionData.doctor_name,
            prescriptionData.medical_record_id,
            prescriptionData.diagnosis || null,
            prescriptionData.notes || null,
            prescriptionData.status || 'pending'
          ]
        );
        
        // Process prescription items
        for (const item of prescriptionData.items) {
          // Find medicine by name
          const [existingMedicines] = await connection.query(
            'SELECT id, stock FROM medicines WHERE name = ?',
            [item.medicine_name]
          );
          
          let medicineId;
          let isAvailable = false;
          
          if (existingMedicines.length > 0) {
            medicineId = existingMedicines[0].id;
            // Check if enough stock is available
            isAvailable = existingMedicines[0].stock >= item.quantity;
          } else {
            // Create a new medicine entry with minimal data
            const [newMedicine] = await connection.query(
              `INSERT INTO medicines (name, description, stock, minimum_stock, unit, price)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [
                item.medicine_name,
                '',
                10, // Default stock
                3,  // Default minimum stock
                item.medicine_unit || 'tablet',
                0   // Default price
              ]
            );
            
            medicineId = newMedicine.insertId;
            isAvailable = true; // Assume new medicine is available
          }
          
          // Insert prescription item
          await connection.query(
            `INSERT INTO prescription_items (
              prescription_id, medicine_id, medicine_name, medicine_unit,
              quantity, dosage, instructions
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              prescriptionData.id,
              medicineId,
              item.medicine_name,
              item.medicine_unit || 'tablet',
              item.quantity,
              item.dosage || null,
              item.instructions || null
            ]
          );
        }
      }
      
      // Commit the transaction
      await connection.commit();
      
      return NextResponse.json({
        message: 'Resep berhasil disinkronkan'
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error syncing prescription:', error);
    return NextResponse.json(
      { message: 'Gagal menyinkronkan resep' },
      { status: 500 }
    );
  }
} 