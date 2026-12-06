const { pool } = require('../config/db');

/**
 * Data access layer for the `admin` table.
 * All queries are parameterized to prevent SQL injection.
 */

async function findByUsernameOrEmail(identifier) {
  const [rows] = await pool.query(
    `SELECT admin_id, username, email, password, created_at
     FROM admin
     WHERE username = ? OR email = ?
     LIMIT 1`,
    [identifier, identifier]
  );
  return rows[0] || null;
}

async function findById(adminId) {
  const [rows] = await pool.query(
    `SELECT admin_id, username, email, created_at
     FROM admin
     WHERE admin_id = ?
     LIMIT 1`,
    [adminId]
  );
  return rows[0] || null;
}

async function createAdmin({ username, email, passwordHash }) {
  const [result] = await pool.query(
    `INSERT INTO admin (username, email, password)
     VALUES (?, ?, ?)`,
    [username, email, passwordHash]
  );
  return findById(result.insertId);
}

async function updatePasswordById(adminId, passwordHash) {
  await pool.query(
    `UPDATE admin SET password = ? WHERE admin_id = ?`,
    [passwordHash, adminId]
  );
}

module.exports = {
  findByUsernameOrEmail,
  findById,
  createAdmin,
  updatePasswordById,
};
