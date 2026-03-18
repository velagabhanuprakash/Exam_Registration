/**
 * Seed script to create an admin user.
 * Run: node scripts/seed-admin.js
 * Works with both SQLite (default) and MongoDB.
 */
import 'dotenv/config';
import { USE_SQLITE } from '../lib/db.js';
import { sqliteDb } from '../lib/sqlite.js';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Admin User';

async function seed() {
  if (USE_SQLITE) {
    const existing = sqliteDb.findUserByEmail(ADMIN_EMAIL);
    if (existing) {
      console.log('Admin user already exists:', ADMIN_EMAIL);
      process.exit(0);
    }
    await sqliteDb.createUser({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'admin',
    });
    console.log('Admin user created:', ADMIN_EMAIL, '(SQLite)');
    process.exit(0);
  }

  const mongoose = (await import('mongoose')).default;
  const User = (await import('../models/User.js')).default;

  if (!process.env.MONGODB_URI) {
    console.error('Set MONGODB_URI in .env for MongoDB');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const existing = await User.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    console.log('Admin user already exists:', ADMIN_EMAIL);
    await mongoose.disconnect();
    process.exit(0);
  }

  await User.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: 'admin',
  });

  console.log('Admin user created:', ADMIN_EMAIL, '(MongoDB)');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
