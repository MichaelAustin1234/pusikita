import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// Define the dokter service URL
const DOCTOR_SERVICE_URL = "http://localhost:5002";

export async function POST(request, { params }) {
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
    
    // Get prescription and check if it exists
    const [prescriptions] = await pool.query(
      'SELECT * FROM prescriptions WHERE id = ?',
      [id]
    );
    
    if (prescriptions.length === 0) {
      return NextResponse.json(
        { message: 'Resep tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Check if prescription is already approved or rejected
    if (prescriptions[0].status !== 'pending') {
      return NextResponse.json(
        { message: `Resep sudah ${prescriptions[0].status === 'approved' ? 'disetujui' : 'ditolak'}` },
        { status: 400 }
      );
    }
    
    // Get prescription items and check availability
    const [items] = await pool.query(`
      SELECT 
        pi.id, 
        pi.prescription_id,
        pi.medicine_id,
        pi.medicine_name,
        pi.quantity,
        m.stock
      FROM prescription_items pi
      LEFT JOIN medicines m ON pi.medicine_id = m.id
      WHERE pi.prescription_id = ?
    `, [id]);
    
    // Check if all medicines are available
    for (const item of items) {
      if (item.stock < item.quantity) {
        return NextResponse.json(
          { message: `Stok ${item.medicine_name} tidak mencukupi untuk resep ini` },
          { status: 400 }
        );
      }
    }
    
    // Begin transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      // Update prescription status to approved
      await connection.query(
        'UPDATE prescriptions SET status = ? WHERE id = ?',
        ['approved', id]
      );
      
      // Update medicine stock
      for (const item of items) {
        await connection.query(
          'UPDATE medicines SET stock = stock - ? WHERE id = ?',
          [item.quantity, item.medicine_id]
        );
      }
      
      // Commit transaction
      await connection.commit();
      
      // Notify the doctor service
      try {
        await fetch(`${DOCTOR_SERVICE_URL}/api/prescriptions/${id}/update-status`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: 'approved' }),
        });
      } catch (notifyError) {
        console.error('Error notifying doctor service:', notifyError);
        // Continue even if notification fails
      }
      
      return NextResponse.json({
        message: 'Resep berhasil disetujui dan stok obat diperbarui'
      });
    } catch (transactionError) {
      // Rollback transaction on error
      await connection.rollback();
      throw transactionError;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error approving prescription:', error);
    return NextResponse.json(
      { message: 'Gagal menyetujui resep' },
      { status: 500 }
    );
  }
} 