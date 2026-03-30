import { NextResponse } from 'next/server';
import pool from '@/lib/db';

// Define the dokter service URL
const DOCTOR_SERVICE_URL = "http://localhost:5002";

export async function GET() {
  try {
    // Get total medicines count
    const [totalMedicinesResult] = await pool.query(
      'SELECT COUNT(*) as count FROM medicines'
    );
    const totalMedicines = totalMedicinesResult[0].count || 0;

    // Get low stock medicines count
    const [lowStockMedicinesResult] = await pool.query(
      'SELECT COUNT(*) as count FROM medicines WHERE stock < minimum_stock'
    );
    const lowStockMedicines = lowStockMedicinesResult[0].count || 0;

    // Get pending prescriptions count
    const [pendingPrescriptionsResult] = await pool.query(
      "SELECT COUNT(*) as count FROM prescriptions WHERE status = 'pending'"
    );
    const pendingPrescriptions = pendingPrescriptionsResult[0].count || 0;

    // Get completed prescriptions count
    const [completedPrescriptionsResult] = await pool.query(
      "SELECT COUNT(*) as count FROM prescriptions WHERE status = 'approved'"
    );
    const completedPrescriptions = completedPrescriptionsResult[0].count || 0;

    return NextResponse.json({
      totalMedicines,
      lowStockMedicines,
      pendingPrescriptions,
      completedPrescriptions
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    
    // In case of database error, return zeros for fallback
    return NextResponse.json(
      { 
        message: 'Gagal mengambil statistik dashboard',
        totalMedicines: 0,
        lowStockMedicines: 0,
        pendingPrescriptions: 0,
        completedPrescriptions: 0,
        error: true
      },
      { status: 500 }
    );
  }
} 