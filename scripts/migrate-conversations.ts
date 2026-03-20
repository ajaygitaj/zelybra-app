/**
 * Migrates from booking-scoped messages to conversation-scoped messages.
 * - Creates the `conversations` table
 * - Drops `booking_id` from messages, adds `conversation_id`
 * Run: npx tsx scripts/migrate-conversations.ts
 */
import { config } from 'dotenv';
config({ path: '.env.local' });

import { neon } from '@neondatabase/serverless';

async function main() {
  const sql = neon(process.env.DATABASE_URL!);

  console.log('Creating conversations table...');
  await sql`
    CREATE TABLE IF NOT EXISTS conversations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      customer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      vendor_profile_id UUID NOT NULL REFERENCES vendor_profiles(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS conversations_user_vendor_idx
    ON conversations(customer_user_id, vendor_profile_id)
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS conversations_customer_idx ON conversations(customer_user_id)
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS conversations_vendor_idx ON conversations(vendor_profile_id)
  `;
  console.log('✓ conversations table created');

  // Drop old messages table and recreate with conversation_id
  // (safe: messages table was just introduced and has no production data)
  console.log('Replacing messages.booking_id with messages.conversation_id...');
  await sql`DROP TABLE IF EXISTS messages`;
  await sql`
    CREATE TABLE messages (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      message_type TEXT NOT NULL DEFAULT 'text',
      is_read BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS messages_conversation_idx
    ON messages(conversation_id, created_at)
  `;
  console.log('✓ messages table recreated with conversation_id');

  console.log('\n✓ Migration complete.');
}

main().catch((err) => {
  console.error('Migration failed:', err.message ?? err);
  process.exit(1);
});
