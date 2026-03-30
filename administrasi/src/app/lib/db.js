import mysql from 'mysql2/promise';

// Create a connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'puskita_administrasi',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Export a simplified query interface
export const db = {
  query: async (sql, params) => {
    const [rows] = await pool.query(sql, params);
    return rows;
  }
};

export default pool; 