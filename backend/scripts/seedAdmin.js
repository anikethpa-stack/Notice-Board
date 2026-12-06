/**
 * Controlled setup script to create or reset initial administrator accounts.
 * Reads credentials from environment variables in backend/.env.
 *
 * Supports:
 *   - Primary: SEED_ADMIN_USERNAME, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD
 *   - Additional numbered emails: SEED_ADMIN_EMAIL1, SEED_ADMIN_EMAIL2, ...
 *     (optional SEED_ADMIN_USERNAME1 / SEED_ADMIN_PASSWORD1; falls back to email prefix & SEED_ADMIN_PASSWORD)
 *   - Comma-separated list: SEED_ADMIN_EMAILS
 *
 * Usage:
 *   npm run seed:admin
 *   node scripts/seedAdmin.js --reset   (updates password if admin already exists)
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool, testConnection } = require('../config/db');
const adminModel = require('../models/adminModel');

function collectAdminEntries() {
  const entries = [];
  const seenEmails = new Set();

  const defaultUsername = String(process.env.SEED_ADMIN_USERNAME || '').trim();
  const defaultPassword = String(process.env.SEED_ADMIN_PASSWORD || '');
  const primaryEmail = String(process.env.SEED_ADMIN_EMAIL || '').trim();

  if (primaryEmail) {
    seenEmails.add(primaryEmail.toLowerCase());
    entries.push({
      username: defaultUsername || primaryEmail.split('@')[0],
      email: primaryEmail,
      password: defaultPassword,
    });
  }

  // Numbered entries: SEED_ADMIN_EMAIL1, SEED_ADMIN_EMAIL2, ...
  const numberedKeys = Object.keys(process.env)
    .filter((key) => /^SEED_ADMIN_EMAIL\d+$/.test(key))
    .sort((a, b) => Number(a.replace('SEED_ADMIN_EMAIL', '')) - Number(b.replace('SEED_ADMIN_EMAIL', '')));

  for (const key of numberedKeys) {
    const suffix = key.replace('SEED_ADMIN_EMAIL', '');
    const email = String(process.env[key] || '').trim();
    if (!email || seenEmails.has(email.toLowerCase())) continue;

    seenEmails.add(email.toLowerCase());
    const specificUsername = String(process.env[`SEED_ADMIN_USERNAME${suffix}`] || '').trim();
    const specificPassword = String(process.env[`SEED_ADMIN_PASSWORD${suffix}`] || '');

    entries.push({
      username: specificUsername || email.split('@')[0],
      email,
      password: specificPassword || defaultPassword,
    });
  }

  // Optional comma-separated SEED_ADMIN_EMAILS
  const extraEmails = String(process.env.SEED_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);

  for (const email of extraEmails) {
    if (seenEmails.has(email.toLowerCase())) continue;
    seenEmails.add(email.toLowerCase());
    entries.push({
      username: email.split('@')[0],
      email,
      password: defaultPassword,
    });
  }

  return entries;
}

async function resolveUniqueUsername(preferredUsername, email) {
  const base = (preferredUsername || email.split('@')[0]).slice(0, 45);
  let candidate = base;
  let counter = 1;

  while (await adminModel.findByUsernameOrEmail(candidate)) {
    const fallbackBase = email.split('@')[0].slice(0, 40);
    candidate = counter === 1 && fallbackBase !== base
      ? fallbackBase
      : `${fallbackBase}_${counter}`;
    counter += 1;
  }

  return candidate;
}

async function seedAdmins() {
  const entries = collectAdminEntries();
  const shouldReset = process.argv.includes('--reset');

  if (entries.length === 0) {
    console.error('Missing SEED_ADMIN_EMAIL in .env');
    process.exit(1);
  }

  for (const entry of entries) {
    if (!entry.password || entry.password.length < 8) {
      console.error(
        `Password for ${entry.email} must be at least 8 characters long.`
      );
      process.exit(1);
    }
  }

  try {
    await testConnection();

    for (const entry of entries) {
      const existingByEmail = await adminModel.findByUsernameOrEmail(entry.email);
      const passwordHash = await bcrypt.hash(entry.password, 10);

      if (existingByEmail) {
        if (shouldReset) {
          await adminModel.updatePasswordById(
            existingByEmail.admin_id,
            passwordHash
          );
          console.log(
            `Updated password for existing admin "${existingByEmail.username}" (${existingByEmail.email}, ID: ${existingByEmail.admin_id}).`
          );
        } else {
          console.log(
            `Admin account "${existingByEmail.username}" (${existingByEmail.email}, ID: ${existingByEmail.admin_id}) already exists. Use --reset to update password.`
          );
        }
        continue;
      }

      const uniqueUsername = await resolveUniqueUsername(
        entry.username,
        entry.email
      );
      const created = await adminModel.createAdmin({
        username: uniqueUsername,
        email: entry.email,
        passwordHash,
      });

      console.log(
        `Created admin account "${created.username}" (${created.email}, ID: ${created.admin_id}).`
      );
    }
  } catch (err) {
    console.error('Failed to seed admin accounts:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedAdmins();
