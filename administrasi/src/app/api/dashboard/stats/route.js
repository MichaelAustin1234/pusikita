import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    // Get total patients count
    const [patientsResult] = await pool.query(
      'SELECT COUNT(*) as count FROM patients'
    );
    const totalPatients = patientsResult[0].count;

    // Get scheduled appointments count (not completed)
    const [scheduledAppointmentsResult] = await pool.query(
      "SELECT COUNT(*) as count FROM appointments WHERE status = 'scheduled'"
    );
    const scheduledAppointments = scheduledAppointmentsResult[0].count;

    // Get completed appointments count
    const [completedAppointmentsResult] = await pool.query(
      "SELECT COUNT(*) as count FROM appointments WHERE status = 'completed'"
    );
    const completedAppointments = completedAppointmentsResult[0].count;

    // Get previous period stats (last month)
    const currentDate = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(currentDate.getMonth() - 1);
    
    const firstDayLastMonth = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1);
    const lastDayLastMonth = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0);

    const [prevPatientsResult] = await pool.query(
      'SELECT COUNT(*) as count FROM patients WHERE created_at < ?',
      [firstDayLastMonth]
    );
    const previousPeriodPatients = prevPatientsResult[0].count;

    const [prevScheduledResult] = await pool.query(
      "SELECT COUNT(*) as count FROM appointments WHERE status = 'scheduled' AND created_at BETWEEN ? AND ?",
      [firstDayLastMonth, lastDayLastMonth]
    );
    const previousPeriodScheduled = prevScheduledResult[0].count;

    const [prevCompletedResult] = await pool.query(
      "SELECT COUNT(*) as count FROM appointments WHERE status = 'completed' AND created_at BETWEEN ? AND ?",
      [firstDayLastMonth, lastDayLastMonth]
    );
    const previousPeriodCompleted = prevCompletedResult[0].count;

    return NextResponse.json({
      totalPatients,
      scheduledAppointments,
      completedAppointments,
      previousPeriodPatients,
      previousPeriodScheduled,
      previousPeriodCompleted
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
} 