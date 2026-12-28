import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { loadConfig } from './config.js';
import { connectDb, disconnectDb } from './db.js';
import { User } from './models/User.js';

const config = loadConfig();
const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
if (!email.includes('@') || password.length < 10 || password.length > 72) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (10 to 72 characters) in api/.env first.');
  process.exit(1);
}

await connectDb(config.MONGODB_URI);
const passwordHash = await bcrypt.hash(password, config.BCRYPT_COST);
await User.findOneAndUpdate({ email }, { $set: { name: 'Admin', passwordHash, role: 'admin' } }, { upsert: true });
console.log(`Admin account ready: ${email}`);
await disconnectDb();
