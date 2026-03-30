import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ message: 'Logout berhasil' });
  
  // Hapus cookie dengan mengaturnya ke empty string dan expiry yang sudah lewat
  response.cookies.set('admin_session', '', {
    httpOnly: true,
    path: '/',
    expires: new Date(0),
  });
  
  return response;
} 