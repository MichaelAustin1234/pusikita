import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { username, password } = await request.json();
    
    // Validate required fields
    if (!username || !password) {
      return NextResponse.json(
        { message: 'Username dan password diperlukan' },
        { status: 400 }
      );
    }
    
    // Check if the user exists
    const [users] = await pool.query(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    
    if (users.length === 0) {
      return NextResponse.json(
        { message: 'Username atau password salah' },
        { status: 401 }
      );
    }
    
    const user = users[0];
    
    // Compare password
    const passwordMatch = await bcrypt.compare(password, user.password);
    
    if (!passwordMatch) {
      return NextResponse.json(
        { message: 'Username atau password salah' },
        { status: 401 }
      );
    }
    
    // Set session cookie
    const cookieStore = cookies();
    cookieStore.set('pharmacy_session', JSON.stringify({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 1 day
      path: '/',
    });
    
    // Return user data without password
    const { password: _, ...userData } = user;
    
    return NextResponse.json({
      message: 'Login berhasil',
      user: userData
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
} 