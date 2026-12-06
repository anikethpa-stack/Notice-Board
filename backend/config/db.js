const mysql = require('mysql2/promise');

/**
 * MySQL connection pool configured via environment variables.
 * dateStrings: true keeps DATE columns as YYYY-MM-DD strings without UTC shifting.
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'college_notice_board',
  // Allow RSA public-key retrieval for local Docker networking.
  // For production, prefer TLS or a trusted server public key.
  allowPublicKeyRetrieval: true,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
});

/**
 * Verifies database connectivity during startup or diagnostics.
 */
async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  testConnection,
};
