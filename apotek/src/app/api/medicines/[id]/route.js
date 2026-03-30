import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// GET medicine by ID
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
    
    // Get the medicine
    const [medicines] = await pool.query(
      'SELECT * FROM medicines WHERE id = ?',
      [id]
    );
    
    if (medicines.length === 0) {
      return NextResponse.json(
        { message: 'Obat tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(medicines[0]);
  } catch (error) {
    console.error('Error fetching medicine:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data obat' },
      { status: 500 }
    );
  }
}

// Update medicine
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const data = await request.json();
    const { name, description, stock, minimum_stock, unit, price } = data;
    
    // Validate required fields
    if (!name || stock === undefined || minimum_stock === undefined || !unit || price === undefined) {
      return NextResponse.json(
        { message: 'Data obat tidak lengkap' },
        { status: 400 }
      );
    }
    
    // Get user session
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('pharmacy_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    // Check if medicine exists
    const [existingMedicine] = await pool.query(
      'SELECT id FROM medicines WHERE id = ?',
      [id]
    );
    
    if (existingMedicine.length === 0) {
      return NextResponse.json(
        { message: 'Obat tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Update the medicine
    await pool.query(
      `UPDATE medicines 
       SET name = ?, description = ?, stock = ?, minimum_stock = ?, unit = ?, price = ? 
       WHERE id = ?`,
      [name, description || '', stock, minimum_stock, unit, price, id]
    );
    
    return NextResponse.json({
      message: 'Obat berhasil diperbarui'
    });
  } catch (error) {
    console.error('Error updating medicine:', error);
    return NextResponse.json(
      { message: 'Gagal memperbarui obat' },
      { status: 500 }
    );
  }
}

// Delete medicine
export async function DELETE(request, { params }) {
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
    
    // Check if medicine exists
    const [existingMedicine] = await pool.query(
      'SELECT id FROM medicines WHERE id = ?',
      [id]
    );
    
    if (existingMedicine.length === 0) {
      return NextResponse.json(
        { message: 'Obat tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Check if medicine is used in any prescriptions
    const [prescriptionItems] = await pool.query(
      'SELECT id FROM prescription_items WHERE medicine_id = ? LIMIT 1',
      [id]
    );
    
    if (prescriptionItems.length > 0) {
      return NextResponse.json(
        { message: 'Obat ini digunakan dalam resep dan tidak dapat dihapus' },
        { status: 400 }
      );
    }
    
    // Delete the medicine
    await pool.query('DELETE FROM medicines WHERE id = ?', [id]);
    
    return NextResponse.json({
      message: 'Obat berhasil dihapus'
    });
  } catch (error) {
    console.error('Error deleting medicine:', error);
    return NextResponse.json(
      { message: 'Gagal menghapus obat' },
      { status: 500 }
    );
  }
} 