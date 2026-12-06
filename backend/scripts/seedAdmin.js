/**
 * Controlled setup script to create or reset the initial administrator account.
 * Reads credentials from environment variables in backend/.env.
 *
 * Usage:
 *   npm run seed:admin
 *   node scripts/seedAdmin.js --reset   (updates password if admin already exists)
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool, testConnection } = require('../config/db');
const adminModel = require('../models/adminModel');

async function seedAdmin() {
  const username = String(process.env.SEED_ADMIN_USERNAME || '').trim();
  const email = String(process.env.SEED_ADMIN_EMAIL || '').trim();
  const password = String(process.env.SEED_ADMIN_PASSWORD || '');
  const shouldReset = process.argv.includes('--reset');

  if (!username || !email || !password) {
    console.error(
      'Missing SEED_ADMIN_USERNAME, SEED_ADMIN_EMAIL, or SEED_ADMIN_PASSWORD in .env'
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('SEED_ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  try {
    await testConnection();

    const existing =
      (await adminModel.findByUsernameOrEmail(username)) ||
      (await adminModel.findByUsernameOrEmail(email));

    const passwordHash = await bcrypt.hash(password, 10);

    if (existing) {
      if (shouldReset) {
        await adminModel.updatePasswordById(existing.admin_id, passwordHash);
        console.log(
          `Updated password for existing admin "${existing.username}" (ID: ${existing.admin_id}).`
        );
      } else {
        console.log(
          `Admin account "${existing.username}" already exists (ID: ${existing.admin_id}). Use --reset to update password.`
        );
      }
      return;
    }

    const created = await adminModel.createAdmin({
      username,
      email,
      passwordHash,
    });
    console.log(
      `Created initial admin account "${created.username}" (${created.email}, ID: ${created.admin_id}).`
    );
  } catch (err) {
    console.error('Failed to seed admin account:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedAdmin();
