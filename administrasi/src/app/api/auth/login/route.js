import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request) {
  try {
    const { username, password } = await request.json();
    if (!username || !password) {
      return NextResponse.json({ error: 'Username dan password wajib diisi' }, { status: 400 });
    }
    const [users] = await pool.query(
      'SELECT id, username FROM users WHERE username = ? AND password = ?',
      [username, password]
    );
    if (users.length === 0) {
      return NextResponse.json({ error: 'Username atau password salah' }, { status: 401 });
    }
    // Set cookie sederhana (bukan untuk produksi)
    const response = NextResponse.json({ message: 'Login berhasil' });
    response.cookies.set('admin_session', users[0].id, {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 2, // 2 jam
    });
    return response;
  } catch (err) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 