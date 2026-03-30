import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import pool from '@/lib/db';

export async function POST(request) {
  try {
    const { username, password, name, specialty, role } = await request.json();
    
    // Validate required fields
    if (!username || !password || !name) {
      return NextResponse.json(
        { message: 'Username, password, dan nama diperlukan' },
        { status: 400 }
      );
    }
    
    // Check if the username already exists
    const [existingUsers] = await pool.query(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );
    
    if (existingUsers.length > 0) {
      return NextResponse.json(
        { message: 'Username sudah digunakan' },
        { status: 400 }
      );
    }
    
    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Insert the new user
    const [result] = await pool.query(
      'INSERT INTO users (username, password, name, specialty, role) VALUES (?, ?, ?, ?, ?)',
      [username, hashedPassword, name, specialty || 'Umum', role || 'doctor']
    );
    
    if (!result.insertId) {
      throw new Error('Failed to register user');
    }
    
    return NextResponse.json({
      message: 'Registrasi berhasil',
      userId: result.insertId
    });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
} 