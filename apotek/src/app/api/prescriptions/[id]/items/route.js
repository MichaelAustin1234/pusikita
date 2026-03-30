import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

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
    
    // Get the prescription items
    const [items] = await pool.query(`
      SELECT 
        pi.id, 
        pi.prescription_id,
        pi.medicine_id,
        pi.medicine_name,
        pi.medicine_unit,
        pi.quantity,
        pi.dosage,
        pi.instructions,
        m.stock,
        m.minimum_stock,
        CASE WHEN m.stock >= pi.quantity THEN TRUE ELSE FALSE END as is_available
      FROM prescription_items pi
      LEFT JOIN medicines m ON pi.medicine_id = m.id
      WHERE pi.prescription_id = ?
    `, [id]);
    
    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching prescription items:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data item resep' },
      { status: 500 }
    );
  }
} 