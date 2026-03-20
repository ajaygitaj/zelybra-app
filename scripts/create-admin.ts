/**
 * Creates the admin user directly in the DB (no HTTP API needed).
 * Run: npx tsx scripts/create-admin.ts
 */
import { config } from 'dotenv';
config({ path: '.env.local' });

import { neon } from '@neondatabase/serverless';
import { scryptAsync } from '@noble/hashes/scrypt.js';
import { bytesToHex, hexToBytes, randomBytes } from '@noble/hashes/utils.js';

const EMAIL = 'zelybra.admin2026@gmail.com';
const PASSWORD = 'Zelybra@2026';
const FULL_NAME = 'Zelybra Admin';

async function hashPassword(password: string): Promise<string> {
  const salt = bytesToHex(randomBytes(16));
  const key = await scryptAsync(password.normalize('NFKC'), salt, {
    N: 16384, r: 16, p: 1, dkLen: 64,
    maxmem: 128 * 16384 * 16 * 2,
  });
  return `${salt}:${bytesToHex(key)}`;
}

async function main() {
  const sql = neon(process.env.DATABASE_URL!);

  // 1. Check if user already exists
  const existing = await sql`SELECT id, email, role FROM users WHERE email = ${EMAIL}`;

  let userId: string;

  if (existing.length > 0) {
    userId = existing[0].id;
    console.log('User already exists, updating role to admin...');
    await sql`UPDATE users SET role = 'admin', updated_at = NOW() WHERE id = ${userId}`;
  } else {
    // 2. Insert user
    const [user] = await sql`
      INSERT INTO users (id, full_name, email, role, created_at, updated_at)
      VALUES (gen_random_uuid(), ${FULL_NAME}, ${EMAIL}, 'admin', NOW(), NOW())
      RETURNING id
    `;
    userId = user.id;
    console.log('✓ User created:', userId);
  }

  // 3. Upsert account (credential provider)
  const existingAccount = await sql`SELECT id FROM account WHERE user_id = ${userId} AND provider_id = 'credential'`;

  const hashed = await hashPassword(PASSWORD);

  if (existingAccount.length > 0) {
    await sql`UPDATE account SET password = ${hashed}, updated_at = NOW() WHERE user_id = ${userId} AND provider_id = 'credential'`;
    console.log('✓ Password updated');
  } else {
    await sql`
      INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at)
      VALUES (gen_random_uuid()::text, ${userId}, 'credential', ${userId}, ${hashed}, NOW(), NOW())
    `;
    console.log('✓ Account record created');
  }

  // 4. Confirm
  const [final] = await sql`SELECT id, email, role FROM users WHERE id = ${userId}`;
  console.log('\n✓ Admin user ready:', final);
  console.log('\nLogin at: http://localhost:3000/admin');
  console.log('Email   :', EMAIL);
  console.log('Password:', PASSWORD);
}

main().catch((err) => {
  console.error('Error:', err.message ?? err);
  process.exit(1);
});
