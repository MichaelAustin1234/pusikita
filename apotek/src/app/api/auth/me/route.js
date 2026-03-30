import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import pool from '@/lib/db';

export async function GET() {
  try {
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('pharmacy_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }
    
    const session = JSON.parse(sessionCookie.value);
    
    // Verify that the user still exists in the database
    const [users] = await pool.query(
      'SELECT id, username, name, role FROM users WHERE id = ?',
      [session.id]
    );
    
    if (users.length === 0) {
      cookieStore.delete('pharmacy_session');
      return NextResponse.json(
        { message: 'Pengguna tidak ditemukan' },
        { status: 401 }
      );
    }
    
    const user = users[0];
    
    return NextResponse.json({
      message: 'Authenticated',
      user
    });
  } catch (error) {
    console.error('Auth check error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
} 