import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

// GET all medicines
export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const searchTerm = searchParams.get('search');
    const lowStock = searchParams.get('lowStock') === 'true';
    
    // Get user session
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('pharmacy_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    let query = 'SELECT * FROM medicines';
    const queryParams = [];
    
    if (searchTerm) {
      query += ' WHERE name LIKE ? OR description LIKE ?';
      queryParams.push(`%${searchTerm}%`, `%${searchTerm}%`);
    }
    
    if (lowStock) {
      query += searchTerm ? ' AND' : ' WHERE';
      query += ' stock < minimum_stock';
    }
    
    query += ' ORDER BY name ASC';
    
    const [medicines] = await pool.query(query, queryParams);
    
    return NextResponse.json(medicines);
  } catch (error) {
    console.error('Error fetching medicines:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data obat' },
      { status: 500 }
    );
  }
}

// Create new medicine
export async function POST(request) {
  try {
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
    
    // Create medicine
    const [result] = await pool.query(
      `INSERT INTO medicines (name, description, stock, minimum_stock, unit, price) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, description || '', stock, minimum_stock, unit, price]
    );
    
    return NextResponse.json({
      message: 'Obat berhasil ditambahkan',
      id: result.insertId
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating medicine:', error);
    return NextResponse.json(
      { message: 'Gagal menambahkan obat' },
      { status: 500 }
    );
  }
} 