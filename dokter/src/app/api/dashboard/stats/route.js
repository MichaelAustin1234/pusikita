import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { format } from 'date-fns';

// Define the administrasi service URL
const ADMIN_SERVICE_URL = "http://localhost:5001";

export async function GET() {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    
    // Get today's appointments count from the administration database
    // This now includes all appointments for today, regardless of status
    const adminAppointmentsResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments?date=${today}&countOnly=true`);
    
    if (!adminAppointmentsResponse.ok) {
      throw new Error('Failed to fetch appointment counts from administration service');
    }
    
    const adminAppointmentsData = await adminAppointmentsResponse.json();
    
    // Get pending appointments count specifically 
    const pendingAppointmentsResponse = await fetch(`${ADMIN_SERVICE_URL}/api/appointments?date=${today}&status=scheduled&countOnly=true`);
    
    if (!pendingAppointmentsResponse.ok) {
      throw new Error('Failed to fetch pending appointments from administration service');
    }
    
    const pendingAppointmentsData = await pendingAppointmentsResponse.json();
    
    // Get medical records created today
    const [medicalRecords] = await pool.query(`
      SELECT COUNT(*) as count FROM medical_records 
      WHERE DATE(created_at) = ?
    `, [today]);
    
    // Get prescriptions created today
    const [prescriptions] = await pool.query(`
      SELECT COUNT(*) as count FROM prescriptions 
      WHERE DATE(created_at) = ?
    `, [today]);
    
    return NextResponse.json({
      todayAppointments: adminAppointmentsData.count || 0,
      pendingAppointments: pendingAppointmentsData.count || 0,
      medicalRecordsToday: medicalRecords[0].count,
      prescriptionsToday: prescriptions[0].count
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    
    // In case of connection error, return available data and fallback for the rest
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      // Try to get local data at least
      const [medicalRecords] = await pool.query(`
        SELECT COUNT(*) as count FROM medical_records 
        WHERE DATE(created_at) = ?
      `, [today]);
      
      const [prescriptions] = await pool.query(`
        SELECT COUNT(*) as count FROM prescriptions 
        WHERE DATE(created_at) = ?
      `, [today]);
      
      return NextResponse.json({
        todayAppointments: 0, // Fallback
        pendingAppointments: 0, // Fallback
        medicalRecordsToday: medicalRecords[0].count,
        prescriptionsToday: prescriptions[0].count,
        adminServiceError: true
      });
    } catch (fallbackError) {
      console.error('Error in fallback stats:', fallbackError);
      return NextResponse.json(
        { 
          message: 'Gagal mengambil statistik dashboard',
          todayAppointments: 0,
          pendingAppointments: 0,
          medicalRecordsToday: 0,
          prescriptionsToday: 0,
          adminServiceError: true
        },
        { status: 500 }
      );
    }
  }
}